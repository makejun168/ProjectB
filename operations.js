const operations = [
  {
    title: '账号与登录状态',
    note: '选择账号，核对登录状态和关联角色。同一账号可以在不同区服拥有多个角色。',
    records: [
      ['星野', 'UID 10241', '正常', '关联角色', '云帆（晨曦服）、海盐（暮色服）。核对玩家当前使用的角色后，再查询奖励记录。'],
      ['青石', 'UID 10256', '限制登录', '限制范围', '账号下的角色「山岚」暂时无法登录。可在封禁管理中查看原因与处理期限。']
    ]
  },
  {
    title: '角色档案',
    note: '按区服和角色 ID 区分同一账号下的角色，核对等级、归属和活动资格。',
    records: [
      ['云帆', '晨曦服 · R301', 'Lv. 32', '活动资格', '属于 UID 10241，已完成晨曦服建造挑战。奖励邮件发放给角色 R301。'],
      ['海盐', '暮色服 · R802', 'Lv. 16', '活动资格', '同属 UID 10241。暮色服未参与本次建造挑战，角色 R802 没有对应的活动邮件。']
    ]
  },
  {
    title: '封禁与申诉记录',
    note: '复核违规原因、限制范围和期限。保留已解除的记录，供后续申诉查询。',
    records: [
      ['青石', 'UID 10256', '封禁中', '限制登录 · 7 天', '因违规使用自动化脚本限制账号登录。复核时需对照原始记录和玩家申诉材料。'],
      ['白露', 'UID 10279', '已解除', '解除记录', '玩家提交申诉后，复核发现证据不足，已提前解除登录限制并保留处理记录。']
    ]
  },
  {
    title: '游戏内邮件',
    note: '核对收件范围、附件和领取状态，区分定向奖励与全服通知。',
    records: [
      ['建造挑战奖励', '晨曦服 · R301', '待领取', '云帆 · 建造材料包 × 1', '邮件已送达角色 R301，附件尚未领取。玩家可切换至晨曦服，使用「云帆」打开邮箱领取。'],
      ['版本维护通知', '全部区服', '已发送', '系统通知 · 无附件', '面向所有区服发布维护时间与更新说明，玩家登录后可在系统邮箱查看。']
    ]
  },
  {
    title: '玩家创作内容审核',
    note: '结合玩家举报、作品信息和复核结果，判断地图、建筑等作品是否适合公开展示。',
    records: [
      ['云端乐园', '地图 · M203', '待复核', '举报原因 · 描述不符', '玩家反馈封面与实际地图不一致。需要比对当前发布版本的封面、描述和地图内容。'],
      ['林间小屋', '建筑 · B106', '已通过', '审核结果 · 公开展示', '创作者更新了作品说明。复核确认预览与建筑内容一致，保留当前版本的审核记录。']
    ]
  }
];

const consolePanel = document.querySelector('.ops-console');
const menu = consolePanel.querySelectorAll('.ops-menu button');
const records = consolePanel.querySelector('.ops-records');
const detail = consolePanel.querySelector('.ops-detail');

function showRecord(button, heading, description) {
  for (const row of records.children) {
    row.setAttribute('aria-pressed', row === button);
  }
  const title = document.createElement('strong');
  title.textContent = heading;
  const text = document.createElement('p');
  text.textContent = description;
  detail.replaceChildren(title, text);
}

function openModule(index) {
  const module = operations[index];
  menu.forEach((item, position) => item.setAttribute('aria-pressed', position === index));
  consolePanel.querySelector('h4').textContent = module.title;
  consolePanel.querySelector('.ops-note').textContent = module.note;
  records.replaceChildren();
  for (const [name, identifier, status, heading, description] of module.records) {
    const button = document.createElement('button');
    button.type = 'button';
    for (const value of [name, identifier, status]) {
      const cell = document.createElement('span');
      cell.textContent = value;
      button.append(cell);
    }
    button.addEventListener('click', () => showRecord(button, heading, description));
    records.append(button);
  }
  records.firstElementChild.click();
}

menu.forEach((button, index) => button.addEventListener('click', () => openModule(index)));
openModule(0);
