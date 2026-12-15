# Learn Viewer Amplify Prototype
This is a prototype for integrating the viewer with Amplify Auth and Database.

## Install and run locally
You can run both the vite frontend app and the amplify local backend.

Prerequisites: You **must** have installed...
* [ ] Docker, as amplify uses a docker container to serve the backend
* [ ] AWS CLI (e.g. `brew install awscli`), to use AWS command line tools

Once these are available, it should be as simple as:

```sh
npm ci
npm run amplify
```

## Running AWS amplify locally
This prototype is based entirely on running amplify locally. Amplify provides a [PostgREST](https://docs.postgrest.org/en/v16/)-based backend built around the SQL migrations in the [/migrations](./src/migrations/) folder. It also provides authentication.

The basics you need are:
* `aws amplifygen3 local run` to run the backend and database.
* `aws amplifygen3 local migration create -d 'some description'` to create a new migration in order to modify the databse.
* `aws amplifygen3 local migration apply` to apply any migrations you have created.
* `aws amplifygen3 local db connect` to get a `psql`-like interface to interact with the database. The app's database will be in `amplify`, so use `\c amplify` to connect to it and `\dt` to list tables. For example, with one user logged in and having filled out their preferred name:
   
   ```sh
   % aws amplifygen3 local db connect
   psql (17.12)
   Type "help" for help.

   amplify=> \c amplify
   You are now connected to database "amplify" as user "amplify_admin".
   amplify=> \dt
               List of relations
   Schema |   Name   | Type  |     Owner     
   --------+----------+-------+---------------
   public | profiles | table | amplify_admin
   (1 row)

   amplify=> select * from profiles;
   id |             owner_id             | preferred_name |          email          |       registered_at       
   ----+----------------------------------+----------------+-------------------------+---------------------------
   23 | 29HWysb02LYiJgqI2Ud3eM2L71YMsmbI | Matt N McKnett | mmcknett+test@gmail.com | 2026-12-15 19:24:15.01+00
   (1 row)
   ```

## Prototype Details
The prototype implements two things:
* Authentication (User Signup/Login)
* Profile lazy creation and updating preferred name

### Authentication
The amplify API interactions are wrapped in functions in [backend.ts](./src/backend.ts). Everything starts with calling `backend()`, which gives you a `BackendClient` singleton. From that is built `signIn`, `signUp`, `signOut`, and `currentUser`. The [AccountControl](./src/components/account-control.tsx) component makes use of these via some small wrappers that are embedded directly in the [root navigation](./src/routes/__root.tsx) component.

The `signIn` and `signUp` functions use built-in authentication pages (i.e. [managed sign-in](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-managed-sign-in.html)) from the generated backend. There is an option to use the API to implement authentication UI yourself (see: [Step 4: Build the Page](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-managed-sign-in.html) from the fullstack tutorial).

Also supported, by modifying [amplify.jsonc](./amplify.jsonc), are:
* [Two-factor auth](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-two-step.html#backend-auth-two-step-turn-on)
* [3rd-party login](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-social.html)
* [Magic email links](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-passwordless.html)
* [Passkeys](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-passkeys.html)

### Database
The database is defined via [/migrations](./migrations). Authorization is handled directly via row-level security (RLS) and policies defined in the migrations (e.g. see the [migration that creates the profiles table](migrations/20261208214008_create_user_profiles.sql)).

Note that the prototype can assume that a user can select everything from `profiles` and only expect to get 0 or 1 row as a result. This isn't the ideal way to query `profiles`, but it demonstrates how security works:

```typescript
// From backend_profile.ts
backend()
    .from('profiles')
    .select('*')
    .maybeSingle();
```

Another funny thing about the prototype: rather than ensuring that the `profiles` table is populated for a user during the sign-up flow, it lazy-creates the user profile the moment you navigate to `/profile`. This isn't ideal, but it does demonstrate some guardrails that would be required if any lazy-populate approaches are used. For example, mutating the database on component mount is dangerous because it may lead to duplicate database transactions if components do not account for it. The `useProfile` code accounts for this as-is.

# Learn Viewer legacy info below...
## Overview
This project is a browser app that loads and renders `.md` files created for the Learn platform.

As-is, these markdown files contain custom tags and are associated with YAML configuration that make them hard to navigate outside of the Learning Management System (LMS) they were created to be consumed by. This tool parses the metadata and renders the markdown so that it's possible to view open source curriculum created in this format without needing access to the full LMS. This means you're able to see the course content in a fashion similar to how it's intended to be presented, and that you can interact with any challenges that don't require integration with the LMS. If you use the viewer, you should note that course progress won't be persisted or shared (with you or with anyone else) outside of the browser itself.

To learn more about the Learn course format, see: [Curriculum Structure](./docs/curriculum-structure.md).

## Install and run locally
This is a Vite app. To run it on your computer, make sure you have `node` installed and that `node -v` is the same as the version in [.nvmrc](./.nvmrc). Then, you can `git clone` this repo to a local folder and run these commands from the new folder it creates:

```sh
npm ci
npm run dev
```

This should open http://localhost:5173/ automatically and you should see the app running.

## Testing
To run the automated tests in watch mode:

```sh
npm test:watch
```

We're using [vitest](https://vitest.dev/guide/) as the test runner. It's configured to find tests in any `.test.ts` or `.test.tsx` file, so you only need to add one of these files next to your source code in order to add tests.

## Contributing
Contributions are welcome to this project.
- If you are outside of the organization, you may fork the repository to create branches and submit a PR based on a branch from your fork.
- If you wish to make more frequent contributions or help administer the project, please contact one of the [contributors](https://github.com/cyvaer-llc/learn-viewer/graphs/contributors).

## Deployment
CICD is being handled by AWS Amplify.
- When you create a PR, AWS Amplify will build your code and deploy a preview build. This is a great place to manually test that your changes work in a production-like environment.
- After a change is merged, Amplify will build the `main` branch and automatically deploy it.

## Documentation
Some of the design and architecture decisions are explained in the docs folder. Note: The documentation does not explain how to *use* the app. If you'd like to [contribute](#contributing) that documentation, you are welcome!

See: [docs](./docs/)

## Leftover project setup / TODOs:

### Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
   parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
   },
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list
