# Frontend Walkthrough

Open while reading:

- `src/app/layout.tsx`
- `src/components/app-nav.tsx`
- `src/components/shop-card.tsx`
- `src/app/page.tsx`
- `src/app/cities/[slug]/page.tsx`
- `src/app/shops/[slug]/page.tsx`
- `src/app/favorites/page.tsx`
- `src/app/admin/page.tsx`

This frontend is intentionally simpler in client-state complexity than many React apps. That is not a weakness. It is an architectural choice.

## Page Structure

The main frontend surfaces are:

- home page
- city browse page
- shop detail page
- auth pages
- favorites page
- admin pages

These are not all equal.

The public pages optimize for discovery and understanding.

The admin pages optimize for inspection and operational action.

That difference should affect how you read and review them.

## Component Structure

This codebase is light on reusable components because much of the complexity lives in domain logic and route composition rather than in highly interactive client UI.

That means:

- route pages are important
- components are mostly presentational helpers

Example:

- `ShopCard` is display-oriented
- it does not compute rankings
- it does not fetch data
- it simply renders a shaped shop object

That is healthy.

## Server Versus Client Boundaries

This app mostly leans on server-rendered pages and server actions.

Why that matters:

- less client state to synchronize
- easier tracing of reads and writes
- form submissions are simple to reason about

A junior often equates “more client state” with “more advanced React.”

That is not true.

Sometimes the stronger choice is reducing client complexity.

## Home Page

The home page is a composition page.

It gathers:

- cities
- top shops
- recent activity

It renders:

- product framing
- a city entry grid
- top-ranked shops
- recent operational activity

What it teaches:

- a page can be valuable even if it owns very little logic
- useful pages often compose multiple already-shaped read models

## City Browse Page

This page is the best public example of URL-driven state.

It handles:

- route param for city
- search params for filters and sort
- conversion of URL input into a `ShopFilter`
- rendering of filtered results

What to notice:

- the page does not construct SQL
- the page does not know ranking formulas
- the page does not parse stored JSON-like fields

Those are delegated down.

That is a key maintainability lesson.

If this page owned all those responsibilities, it would become much harder to review and extend.

## Shop Detail Page

This page is one of the most valuable files to study because it combines several concerns:

- detail read model
- ranking transparency
- review list
- review form
- favorite actions
- report-review actions
- related shops

A junior often sees:

- a long page component

A stronger engineer sees:

- one place where many workflows converge
- a page that is still mostly orchestration, not deep business logic

That distinction matters.

## Favorites Page

This is a smaller page, but it teaches a useful pattern:

- authenticated read flow
- simple data presentation
- no unnecessary state complexity

It is often useful to study smaller pages because they show the architecture more clearly than large pages do.

## Admin Frontend Differences

Admin UI is not just “another set of pages.”

It serves different goals:

- visibility
- triage
- corrective action
- inspection of system behavior

Examples:

- duplicates page is about safe resolution of uncertainty
- imports page is about operational debugging
- ranking page is about explainability

That means admin pages should be reviewed with different questions:

- does the operator have enough context?
- are risky actions easy to understand?
- is status visible?
- are side effects obvious enough?

## How Filtering/Search UI Works

The city page demonstrates a straightforward pattern:

1. read URL/search params
2. convert into typed-ish filter object
3. pass filter object to domain query
4. render returned results

This is worth imitating.

Why?

Because it makes filtering:

- URL-addressable
- shareable
- testable
- decoupled from heavy client state

## Where UI State Versus Server State Matters

UI state in this project is minimal and mostly implicit:

- form field values
- current query params

Server state is dominant:

- shops
- rankings
- reviews
- auth/session
- import job history

This is a good reminder that not every React app should centralize everything in client state.

## How User Actions Trigger Writes

Common path:

1. user clicks button or submits form
2. form posts to server action
3. action validates and authorizes
4. domain logic mutates state
5. paths are revalidated
6. UI refreshes

Important lesson:

- many apps feel complicated because engineers blur client intent and server mutation
- this app keeps those steps visible

## How To Review Frontend Code Beyond “Does It Render”

A junior review often stops at:

- does the page show the right data?

A better review asks:

- is the page doing too much domain work?
- are params translated cleanly?
- are forms tied to the correct action?
- are permission-sensitive actions actually protected on the server?
- is the data shape clear or confusing?

Strong frontend review is not only visual review.

It is also:

- data flow review
- responsibility review
- mutation boundary review

## Maintainability Lessons From This Frontend

The frontend stays manageable because:

- pages are mostly orchestration
- domain logic is centralized elsewhere
- components are modest and focused
- server rendering reduces state synchronization overhead

That does not mean the frontend is perfect. It means it reflects clear tradeoffs.

If the UI became much more interactive, likely next steps would include:

- extracting subcomponents from large pages
- introducing stronger typed view models
- adding richer map behavior or client-side interactions carefully

The key word is carefully. More interactivity is not automatically better.

Next:

- Read [07-backend-services-actions-and-data-layer.md](./07-backend-services-actions-and-data-layer.md)
