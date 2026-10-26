/* 衣序 · 美化交互层：卡片错峰入场 / 统计滚动 / Hero 视差 */
(function(){
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  /* 1) 卡片错峰入场：为每次渲染出的卡片设置递增延迟 */
  function stagger(grid){
    if (!grid) return;
    Array.prototype.forEach.call(grid.children, function(card, i){
      if (card.classList.contains('card')) card.style.animationDelay = Math.min(i * 55, 500) + 'ms';
    });
  }
  ['garment-grid', 'jewelry-grid'].forEach(function(id){
    var grid = document.getElementById(id);
    if (!grid) return;
    stagger(grid);
    new MutationObserver(function(){ stagger(grid); }).observe(grid, {childList: true});
  });

  /* 2) 统计数字滚动 */
  function countUp(el){
    var target = parseInt(el.textContent, 10);
    if (isNaN(target)) return;
    var t0 = performance.now(), dur = 650;
    (function tick(t){
      var k = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  ['clothes-count', 'jewels-count'].forEach(function(id){
    var el = document.getElementById(id);
    if (!el) return;
    new MutationObserver(function(){ countUp(el); }).observe(el, {childList: true, characterData: true, subtree: true});
  });

  /* 3) Hero 插画轻微视差（仅指针设备） */
  if (window.matchMedia('(pointer: fine)').matches){
    document.querySelectorAll('.heroart, .avatar-preview').forEach(function(zone){
      var art = zone.querySelector('svg, img');
      if (!art) return;
      zone.addEventListener('mousemove', function(e){
        var r = zone.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        art.style.translate = (x * 10) + 'px ' + (y * 8) + 'px';
      });
      zone.addEventListener('mouseleave', function(){ art.style.translate = '0 0'; });
    });
  }
})();
