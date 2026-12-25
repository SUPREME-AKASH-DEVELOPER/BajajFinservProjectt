# BFHL: letters here, numbers there

Send a mixed list and get it back sorted: numbers, letters, and the highest letter. The page shows it happening, with every item as a paper tile that hops into its own tray.

**Try it:** https://supreme-akash-developer.github.io/BajajFinservProject-frontend/ (the one-page version, using the same API)
**API:** https://bajajfinservprojectt.onrender.com/bfhl

![Letter and number tiles sorted into trays](frontend/public/og.jpg)

Built for the Bajaj Finserv Health developer challenge, qualifier 1.

## The API

`GET /bfhl` returns `{ "operation_code": 1 }`.

`POST /bfhl` sorts a list:

```bash
curl -X POST https://bajajfinservprojectt.onrender.com/bfhl \
  -H "content-type: application/json" \
  -d '{ "data": ["M", "1", "334", "4", "B", "z"] }'
```

```json
{
  "is_success": true,
  "user_id": "22BET10018",
  "email": "akashlakhwan2329@gmail.com",
  "roll_number": "22BET10018",
  "numbers": ["1", "334", "4"],
  "alphabets": ["M", "B", "z"],
  "highest_alphabet": ["z"]
}
```

- Numbers can arrive as `4` or `"4"`. They come back the way they were sent, in the same order.
- Only single letters from A to Z count as letters. Case is ignored when finding the highest.
- Anything else, such as `"ab"` or `"$"`, is left out.
- A bad request gets a `400` with a reason, and more than 100 KB gets a `413`.

The free server goes to sleep when nobody uses it. If it doesn't answer within two and a half seconds, the page sorts the list itself with the same rules and says so.

## Run it

The API has no dependencies, only Node 18 or newer.

```bash
cd backend
npm start        # http://localhost:3001/bfhl
npm test
```

The page is plain HTML, CSS and JavaScript.

```bash
cd frontend
npm run dev
npm test
npm run build    # copies public/ to build/ for hosting
```

One of the tests runs the API's rules and the page's rules on the same list, so the two can't drift apart.

---

Made by [Akash Lakhwan](https://akash-portfolio-ashy.vercel.app/), 22BET10018
