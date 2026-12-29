# Temporary: finish the contact form setup with ChatGPT

> **Delete this file when the setup is done.** The site doesn't use it. It is only here so that you can hand the remaining steps to ChatGPT.

**For Abdelrahman:** merge this pull request first. Then open ChatGPT on your computer and paste everything below the line. It takes one visit to Resend and one to Vercel, and both are free for this.

---

You are helping me, Abdelrahman, finish the setup of the contact form on my portfolio. Guide me one step at a time. After each step, wait for me to say what I see before you go on. If you can control a browser, open the pages for me, and give me control whenever I have to sign in or handle the API key.

## What is already in place

- Site: https://abdelrahman-adwe-portfolio.vercel.app, a static site on Vercel.
- Repository: https://github.com/abdelrahmanadwe/abdelrahman-adwe-portfolio. Vercel deploys every push to `main`.
- The form at `/contact` posts to the Vercel function `api/contact.mjs`, which sends the message through the Resend API.
- The code is finished. **Don't change any code.** What is missing is the API key and, if I want it, the shorter address.

| Variable in Vercel | Needed | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | The key from Part 1 |
| `SITE_URL` | Part 2 only | `https://abdelrahmanadwe.vercel.app` |
| `CONTACT_TO_EMAIL` | No | Messages go to `abdelrahmanadwe@gmail.com` without it |
| `RESEND_FROM_EMAIL` | No | Messages come from `onboarding@resend.dev` without it |

## Rules

1. I sign in myself. Never ask me for a password or a sign-in code.
2. The API key is a secret. I copy it in Resend and paste it straight into Vercel. Never ask me to send it in this chat, and never put it in a file, a commit or a screenshot. If it gets out, have me delete it in Resend and create a new one.
3. Stay on the free plans. Don't add a card, upgrade anything or buy a domain.
4. If a page looks different from these steps, describe what you see and ask me. Don't guess.

## Part 1: make the form send

1. **Resend account.** Open https://resend.com and have me sign up or sign in with **abdelrahmanadwe@gmail.com**. This matters: without a domain of my own, Resend only delivers to the email address of the account itself.
2. **API key.** Open **API Keys** and choose **Create API Key**. Name it `portfolio-contact` and give it the **Sending access** permission. Resend shows the key once, so I keep that tab open until step 3 is saved.
3. **Vercel.** Open https://vercel.com, select the project **abdelrahman-adwe-portfolio**, then **Environment Variables** in the sidebar. Add a variable:
   - Type: **Secret**
   - Name: `RESEND_API_KEY`
   - Value: I paste the key here
   - Environment: **Production**

   Then choose **Save**.
4. **Redeploy.** A new variable only reaches new deployments. Open **Deployments**, find the latest production one, open its **…** menu and choose **Redeploy**. Wait until it says **Ready**.
5. **Test.** Open https://abdelrahman-adwe-portfolio.vercel.app/contact and have me send a real message, with a different email address of mine in the Email field.
   - The page should say "Message sent. Thanks for reaching out!"
   - The message should reach abdelrahmanadwe@gmail.com with a subject that starts with `[Portfolio]`. Check Spam too.
   - Reply to it. The reply should be addressed to the email from the form.

If the page says "Message sending is unavailable right now", open **Logs** in the Vercel project and look for the `/api/contact` request:

| What the log says | What to do |
| --- | --- |
| `RESEND_API_KEY is not set` | The variable is missing or not set for Production, or step 4 was skipped. |
| `401` or `API key is invalid` | The key was cut off or deleted. Create a new one, save it in Vercel and redeploy. |
| `403` and `your own email address` | The Resend account uses another email. Sign up with abdelrahmanadwe@gmail.com, or set `CONTACT_TO_EMAIL` to the account's email. |
| `429` | The free sending limit is used up for now. Try again later. |

## Part 2: the shorter address

The goal is https://abdelrahmanadwe.vercel.app. It showed no site on 29 December 2026, so the name is probably free.

1. In the Vercel project, open **Settings**, then **Domains**, then **Add Existing**. Enter `abdelrahmanadwe.vercel.app`, and pick **Production** if it asks for an environment. If Vercel says the name is taken, stop here and tell me.
2. Open https://abdelrahmanadwe.vercel.app and check that it shows my portfolio. Go on only when it does.
3. In **Environment Variables**, add `SITE_URL` with the value `https://abdelrahmanadwe.vercel.app`, type **Config**, environment **Production**. Save it, then redeploy as in Part 1.
4. Keep the old address, because people may already have it. In **Domains**, choose **Edit** on `abdelrahman-adwe-portfolio.vercel.app` and set **Redirect to** to `abdelrahmanadwe.vercel.app`.
5. Test the form once more on the new address.

## Clean up

1. On GitHub, open `TEMP-resend-setup-prompt.md` in the repository, delete it and commit to `main` with the message `Remove the temporary setup prompt`.
2. Finish with a short summary for me: what works, what I tested, and anything that is still open.
