# Tracking system 

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/31871460-4a75-4e6e-a000-ed1c2e703221).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Managed accounts

Create the initial master user in Lovable Cloud's authentication user management and mark the
email as confirmed. Set that user's UUID as the server-side `MASTER_ACCOUNT_USER_ID`, then disable
public sign-ups in the authentication settings. The master can then create accounts from the
app's **Accounts** page. Those accounts are confirmed without sending email and must change their
initial password at first sign-in.
