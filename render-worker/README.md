# 데코인홈 AI 실사 렌더 중계 서버 (Cloudflare Worker)

플래너(깃허브 페이지)는 API 키를 숨길 수 없어서, 키는 이 중계 서버에만 둡니다.
모델: fal.ai Seedream 5.5 Edit · 1.5K 기준 장당 약 $0.03 + 참고사진 1장당 $0.012 (보통 장당 약 100원)

## 대표님이 하실 일 (10분, 터미널 없이)
1. https://dash.cloudflare.com 로그인 (없으면 무료 가입)
2. 왼쪽 **Workers & Pages → Create → Worker** → 이름 `decoinhome-render` → **Deploy**
3. **Edit code** → 기존 코드를 지우고 `worker.js` 내용을 통째로 붙여넣기 → **Deploy**
4. **Settings → Variables and Secrets → Add**
   - Type: **Secret**, Name: `FAL_KEY`, Value: fal.ai 키 → **Deploy**
   - 한 번 더 **Add** → Type: **Secret**, Name: `RENDER_PW`, Value: 렌더 비밀번호(대표님이 정하신 번호) → **Deploy**
   - (선택) Type: Text, Name: `DAILY_CAP`, Value: `60` — 하루 최대 장수
5. 위쪽에 보이는 주소(`https://decoinhome-render.○○○.workers.dev`)를 Claude에게 알려 주기
   → Claude가 `select/airender.js`의 `RENDER_URL`에 넣고 올립니다.

## 안전장치
- 비밀번호(RENDER_PW)를 맞게 넣은 사람만 그림 생성 (비밀번호는 코드·깃허브에 없음, Cloudflare 비밀값에만)
- 데코인홈 사이트(decoinhome.github.io)에서 온 요청만 받음
- 참고사진은 데코인홈 사이트 사진만 허용, 최대 3장
- 사진 크기 제한, (KV 연결 시) 하루 장수 한도
- 키는 코드·깃허브에 절대 넣지 않음
