/* AI 탭: 작업 흐름 단계 펼침 + 탭 묶음(받는 사람 · 개발 환경) */
(function () {
  var root = document.getElementById('view-ai');
  if (!root) return;

  var FLOW = [
    ['기획서 PDF와 Figma 화면을 맞대 보고 빠진 화면과 문구를 목록으로 뽑아 옵니다. 고객사 자료는 회사 공유 폴더에서 바로 읽어 옵니다.', '목록을 보고 어디까지 고칠지 정합니다. 보통은 기획서와 어긋난 문구까지만 손보게 합니다.'],
    ['베리언트를 만들거나 상태값을 한꺼번에 바꾸고, Unity 이미지 이름을 채우고, 프레임을 정렬하는 반복 작업을 합니다.', '컴포넌트를 어떤 축으로 나눌지, 변수 이름을 어떤 체계로 둘지, 페이지 순서를 어떻게 둘지 정합니다.'],
    ['디자인 검토 AI가 가독성과 간격을 먼저 훑습니다.', '이미지 모서리 값이 버튼과 안 맞거나 아이콘 스타일이 섞인 곳은 AI 점검에 잘 안 걸려서, 직접 보고 다시 시킵니다.'],
    ['내보낼 이미지 이름 목록을 써 오고, 승인이 나면 9-slice 이미지를 잘라 냅니다.', '9-slice는 흰색으로 뽑고 테두리가 있으면 바탕과 나눈다는 규칙을 미리 정해 두고, 올라온 목록을 보고 승인합니다.'],
    ['이미지를 공유 폴더와 Unity 프로젝트에 나눠 넣고 Unity용 형식으로 바꾼 뒤, 제 작업 공간에 올리고 합치기 요청까지 보냅니다.', 'Unity에서 직접 확인한 다음에 올립니다. 메인에 합치는 일은 개발자에게 남기고, 메신저로 보낼 알림 문구는 제가 정합니다.'],
    ['목요일마다 그 주 Figma 작업 기록을 읽어 사내 PMS 주간보고와 팀 시트에 올립니다.', 'Figma 파일과 프로젝트를 짝짓는 법, 근무일을 나누는 기준은 처음에 제가 정해 줬습니다.']
  ];

  function arrows(list, cb) {
    list.forEach(function (b, i) {
      b.addEventListener('click', function () { cb(i); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (n === null) return;
        e.preventDefault(); n = (n + list.length) % list.length; cb(n); list[n].focus();
      });
    });
  }

  var steps = Array.prototype.slice.call(root.querySelectorAll('.ai-flow-steps button'));
  var pAi = root.querySelector('.ai-flow-panel .ai p');
  var pMe = root.querySelector('.ai-flow-panel .me p');
  function pick(i) {
    steps.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    pAi.textContent = FLOW[i][0]; pMe.textContent = FLOW[i][1];
  }
  if (steps.length && pAi && pMe) { arrows(steps, pick); pick(0); }

  root.querySelectorAll('.ai-tabs[data-group]').forEach(function (bar) {
    var g = bar.dataset.group;
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('button'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.ai-tabpanel[data-group="' + g + '"]'));
    function show(i) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    }
    arrows(tabs, show); show(0);
  });
})();
