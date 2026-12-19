/**
 * @OnlyCurrentDoc
 *
 * 문의 접수 웹 앱
 * - 소개 사이트의 문의하기 칸에서 보낸 글을 이 구글 시트 첫 번째 탭에 한 줄씩 쌓아요.
 * - 한 줄이 쌓일 때마다 시트 주인(나)의 gmail 로 알림 메일을 보내요.
 * - 메일 주소는 코드에 적지 않아요. 시트 주인 주소를 저절로 써요.
 *
 * 쓰는 법: 구글 시트 > 확장 프로그램 > Apps Script 에 이 내용을 통째로 붙여 넣어요.
 * 맨 위 @OnlyCurrentDoc 은 "이 시트 하나만 만질게요"라는 표시예요. 지우지 마세요.
 */

// ── 바꿔도 되는 숫자 ──────────────────────────────
const 글자수 = { 이름: 30, 연락처: 100, 내용: 1000 }; // 이보다 긴 글은 잘라서 저장해요
const 하루메일한도 = 30;                              // 하루에 이만큼 넘으면 메일은 쉬고 시트에만 저장해요
const 머리글 = ['받은 시각', '이름', '연락처', '문의 내용'];
// ────────────────────────────────────────────────

/** 웹 앱 주소를 브라우저로 열면 이 글만 보여요. 저장된 내용은 절대 내보내지 않아요. */
function doGet() {
  return ContentService.createTextOutput('문의 접수 웹 앱이 켜져 있습니다.');
}

/** 사이트에서 name · contact · message (+ 숨은 website 칸)를 보내면 여기로 와요. */
function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // 사람 눈에 안 보이는 website 칸이 채워졌다면 자동 프로그램이에요.
    // 저장하지 않지만, 눈치채지 못하게 '성공'이라고만 답해요.
    if (String(p.website || '').trim()) return 답하기(true);

    const 이름 = 한줄로(p.name, 글자수.이름);
    const 연락처 = 한줄로(p.contact, 글자수.연락처);
    const 내용 = 다듬기(p.message, 글자수.내용);
    if (!이름 || !내용) return 답하기(false, 'empty');

    저장하고알리기(이름, 연락처, 내용);
    return 답하기(true);
  } catch (err) {
    console.error(err);
    return 답하기(false, 'error');
  }
}

/** 처음에 한 번 직접 실행해요. 시트에 '시험' 한 줄을 넣고 내 메일로 시험 알림을 보내요. */
function 연결확인() {
  저장하고알리기('시험', '', '연결 확인용 시험 줄이에요. 확인했으면 이 줄은 지워도 돼요.');
  console.log('시트에 시험 줄을 넣고 ' + 내메일() + ' 로 시험 메일을 보냈어요.');
}

// ── 아래는 도우미 함수예요 ─────────────────────────

function 저장하고알리기(이름, 연락처, 내용) {
  const 잠금 = LockService.getScriptLock();
  잠금.waitLock(10000); // 동시에 여러 개가 와도 한 줄씩 차례로 써요
  try {
    const 시트 = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (시트.getLastRow() === 0) {
      시트.appendRow(머리글);
      시트.setFrozenRows(1);
    }
    시트.appendRow([new Date(), 수식막기(이름), 수식막기(연락처), 수식막기(내용)]);
  } finally {
    잠금.releaseLock();
  }
  메일보내기(이름, 연락처, 내용);
}

function 메일보내기(이름, 연락처, 내용) {
  const 오늘 = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const 설정 = PropertiesService.getScriptProperties();
  const 열쇠 = '메일수-' + 오늘;
  const 보낸수 = Number(설정.getProperty(열쇠) || 0);
  if (보낸수 >= 하루메일한도 || MailApp.getRemainingDailyQuota() < 1) return; // 오늘은 시트에만 저장

  MailApp.sendEmail({
    to: 내메일(),
    subject: '[내 사이트 문의] ' + 이름,
    body:
      '사이트 문의하기 칸으로 새 글이 왔어요.\n\n' +
      '이름: ' + 이름 + '\n' +
      '연락처: ' + (연락처 || '(적지 않음)') + '\n\n' +
      '문의 내용:\n' + 내용 + '\n\n' +
      '— 이 글은 문의 시트에도 저장되어 있어요.',
  });
  설정.setProperty(열쇠, String(보낸수 + 1));
}

function 내메일() {
  return Session.getEffectiveUser().getEmail();
}

/** 앞뒤 빈칸을 없애고, 보이지 않는 이상한 글자를 지우고, 길이를 잘라요. */
function 다듬기(값, 최대) {
  return String(값 == null ? '' : 값)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 최대);
}

/** 이름·연락처는 줄바꿈 없이 한 줄로 만들어요. */
function 한줄로(값, 최대) {
  return 다듬기(String(값 == null ? '' : 값).replace(/\s+/g, ' '), 최대);
}

/** = + - @ 로 시작하는 글은 앞에 ' 를 붙여서 수식이 아니라 글자로 저장해요. */
function 수식막기(글) {
  return /^[=+\-@\t\r\n]/.test(글) ? "'" + 글 : 글;
}

/** 사이트에는 성공·실패만 짧게 알려 줘요. 저장된 내용은 돌려주지 않아요. */
function 답하기(성공, 이유) {
  const 결과 = 성공 ? { ok: true } : { ok: false, reason: 이유 };
  return ContentService.createTextOutput(JSON.stringify(결과)).setMimeType(ContentService.MimeType.JSON);
}
