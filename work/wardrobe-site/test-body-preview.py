"""UI test against the running local app. Use an isolated headless browser."""
from pathlib import Path
import os
import struct
import json
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[2]
artifacts=root/'.local-backups'/'body-preview-check'
artifacts.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel=os.environ.get('TEST_BROWSER_CHANNEL','msedge'),headless=True)
    page=browser.new_page(viewport={'width':1440,'height':1050},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:3000/#avatar')
    page.wait_for_load_state('networkidle')
    panel=page.locator('#studio-body-editor')
    expect(panel).to_be_visible()
    expect(panel.locator('.body-four svg')).to_have_count(4)
    before=panel.locator('.body-four').inner_html()
    slider=page.locator('#body-upper_body')
    slider.focus()
    slider.press('End')
    expect(slider).to_have_value('100')
    assert before!=panel.locator('.body-four').inner_html(),'Upper-body control must change geometry'
    page.get_by_role('button',name='确认当前体型',exact=True).click()
    expect(panel.locator('.body-status')).to_contain_text('已确认')
    page.locator('#body-lower_body').focus()
    page.locator('#body-lower_body').press('Home')
    expect(panel.locator('.body-status')).to_contain_text('重新确认')
    page.locator('#body-hair_style').select_option('long')
    page.locator('#body-hair_color').select_option('brown')
    expect(page.locator('#studio-front')).to_be_disabled()
    with page.expect_download() as download:
        page.get_by_role('button',name='下载四视图示意图',exact=True).click()
    exported=artifacts/'four-view.png'
    download.value.save_as(str(exported))
    data=exported.read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>II',data[16:24])==(2080,1100)
    page.get_by_role('button',name='恢复默认',exact=True).click()
    expect(page.locator('#body-upper_body')).to_have_value('50')
    expect(page.locator('#body-lower_body')).to_have_value('50')
    expect(panel.locator('.body-status')).to_contain_text('默认')
    panel.screenshot(path=str(artifacts/'desktop.png'))
    page.set_viewport_size({'width':390,'height':844})
    box=panel.bounding_box()
    assert box['x']>=0 and box['x']+box['width']<=391,box
    assert panel.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),'Body editor overflows on mobile'
    panel.screenshot(path=str(artifacts/'mobile.png'))
    # Controlled API stubs test wiring only, without contacting any model or real account.
    captured=[]
    page.route('**/api/auth/login',lambda route:route.fulfill(json={'token':'test-token','user':{'id':'test-owner','email':'test@example.invalid'}}))
    page.route('**/api/status',lambda route:route.fulfill(json={'database':True,'chatConfigured':False}))
    page.route('**/api/studio/status',lambda route:route.fulfill(json={'configured':True}))
    page.route('**/api/studio/state',lambda route:route.fulfill(json={'tasks':[],'avatars':[]}))
    page.route('**/api/garments',lambda route:route.fulfill(json={'items':[]}))
    def task(route):
        captured.append(route.request.post_data_json)
        route.fulfill(status=202,json={'id':'stub-task','status':'queued'})
    page.route('**/api/studio/tasks',task)
    page.set_viewport_size({'width':1440,'height':1050})
    page.get_by_role('button',name='穿搭助手',exact=False).click()
    page.locator('#account-email').fill('test@example.invalid')
    page.locator('#account-password').fill('test-only-not-a-secret')
    page.locator('#account-form button[value=login]').click()
    expect(page.locator('#account-session')).to_be_visible()
    page.get_by_role('button',name='我的 AI 形象',exact=False).click()
    expect(page.locator('#studio-front')).to_be_disabled()
    page.locator('#body-upper_body').click()
    page.locator('#body-upper_body').press('End')
    expect(page.locator('#body-upper_body')).to_have_value('100')
    page.get_by_role('button',name='确认当前体型',exact=True).click()
    expect(page.locator('#studio-front')).to_be_enabled()
    page.locator('#studio-front').click()
    expect(page.locator('#studio-message')).to_contain_text('正面任务已提交')
    assert captured[0]['body_profile']['upper_body']==100
    assert captured[0]['body_profile']['version']==1
    assert captured[0]['description'],'Structured parameters can generate without free text'
    page.locator('#body-lower_body').focus()
    page.locator('#body-lower_body').press('End')
    expect(page.locator('#studio-front')).to_be_disabled()
    assert len(captured)==1,'Slider movements must not submit model jobs'
    # Visual audit of contrasting extreme profiles, without invoking any API.
    audit=browser.new_page(viewport={'width':1200,'height':1500})
    audit.set_content('<html><body style="margin:20px;background:#fff;font:14px sans-serif"></body></html>')
    audit.add_script_tag(path=str(root/'outputs'/'body-preview.js'))
    audit.evaluate('''()=>{
      const cases=[['上身丰满 / 下身纤细',{upper_body:100,lower_body:0,hair_style:'bob',frame:'feminine'}],['上身纤细 / 下身丰满',{upper_body:0,lower_body:100,hip_width:100,thigh_width:100,hair_style:'none',skin:'deep'}],['最大体型',{...Object.fromEntries(WardrobeBody2D.numeric.map(k=>[k,100])),height_cm:210,frame:'masculine'}],['最小体型',{...Object.fromEntries(WardrobeBody2D.numeric.map(k=>[k,0])),height_cm:140,hair_color:'silver'}]];
      for(const [name,p] of cases){const section=document.createElement('section');section.innerHTML='<h3>'+name+'</h3><div style="display:flex;gap:16px">'+['front','back','left','right'].map(v=>WardrobeBody2D.svg(p,v)).join('')+'</div>';document.body.append(section)}
    }''')
    audit.screenshot(path=str(artifacts/'extremes.png'),full_page=True)
    audit.close()
    assert not errors,errors
    browser.close()
print('PASS: preview geometry, confirmation/reset, PNG export, mobile fit, mocked API parameter handoff and no model calls while dragging; no JS runtime errors')
