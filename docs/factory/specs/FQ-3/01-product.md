# Gate 1: Product. Household task tracker, initial vision

Status: **approved by James, 2026-12-13.** This gate contains no technical content.

Sources are marked. **[James]** is from James's answers on 2026-12-13. **[proposed]** was
drafted by Claude to fill a gap. James accepted every **[proposed]** item, and both of
Claude's "to confirm" readings, when he approved this gate. Anything unmarked restates
James's answers.

## Who it is for

One household: James and his family. **[James]** Each person has their own account.

## The problem

Things that need doing arrive at random moments, usually when you are away from a desk,
with your phone in your hand. **[James]** Some of those things are only yours, like "Start
re-reading Domain Driven Design, first chapter". Others belong to the whole household, like
"Take out the trash".

Today there is no single place that holds both kinds and is shared with the right people.
A personal list doesn't show the household what needs doing. A shared list exposes
personal items to everyone. Without a shared list, chores one person noticed stay
invisible to everyone else.

The second moment is free time. **[James]** When you have a spare half hour and want to get
things done, you want one place that reminds you of tasks you put off and shows the
household tasks your family added that you don't know about yet.

## What it does (first version)

- A person can register, log in, and create a household.
- A person can invite family members to the household by email. **[James]** The invited
  person follows the invite and registers their own account. *Amended, see "Amendments"
  below: in the first version the invite is a link that the inviter sends themselves.*
- It is a web app used in a browser, including the browser on a phone. **[James]** In the
  first version, it can be reached from any device on the home network.
- Each person has exactly one **private** list that only they can see.
- The household has exactly one **shared** list that every member can see and change.
  **[James]** One list each is deliberate for now, and is likely to change later.
- A todo is just three things: its text, when it was created, and whether it is done.
  **[James]** The timestamp is the creation date, not a due date.
- Adding a todo is fast enough to do in the moment, from a phone.
- Todos can be added, edited, ticked off, unticked and deleted. **[James]** On the shared
  list, any household member can do all of these to any todo. That is likely to change
  later.
- A shared todo shows who added it. **[James]**
- **[proposed]** A ticked-off todo stays in its list, crossed out, until someone deletes
  it.

## What success looks like

**[James]** The first version has succeeded when James can:

1. run it on his own machine,
2. open it in a web browser, on that machine or on a phone on the home network,
3. register and log in,
4. create a household and invite his family into it by email,
5. and everyone can then add, see and complete their own private todos and the household's
   shared todos.

**[proposed]** Measures to check about a month after it is in use. James, confirm, change or
strike each one:

- Every member of the household has an account and has added at least one todo.
- Shared todos added by one person are regularly completed by someone else. That shows the
  shared list is doing its job.
- James no longer keeps personal or household todos anywhere else.

## Announcement (as if it shipped)

> **Our household now has one place for everything that needs doing.**
>
> Notice something that needs doing? Pull out your phone and add it. Put it on your own
> private list, or on the household list where everyone will see it. When you have some
> free time, open the app to find what you've put off and what the rest of the family has
> added. Tick things off as you go. Your private list stays yours, and the household list
> belongs to everyone.

## Screens

The rough mockups are in [`mockups/`](mockups/). Open
[`mockups/index.html`](mockups/index.html) in a browser. They are sketches to react to,
sized for a phone, not visual designs.

1. Register / log in
2. Create a household, or join one from an invite
3. Invite family members by email
4. The lists: my private list and the household's shared list, with quick add

## What we are deliberately not doing

**[James]**

- **Not a project manager.** No projects, milestones or workflows.
- **Not for professional or work settings.**
- **Not a general-purpose note-taking app** for individuals.
- **No native phone app.** It is a web app used in the phone's browser.
- **No access from outside the home network in the first version.** Cloud hosting for full
  remote access may come later.
- **No special accounts for children.** A parent sets up a child's account through the
  normal email invite, or the child waits until they are old enough to use email.

**[proposed]** These follow from "a todo is just text, a timestamp and a done flag". James,
confirm or strike each one:

- No due dates, reminders or notifications.
- No assigning shared todos to a particular person.
- No recurring chores.
- No priorities, tags, sub-tasks, attachments or formatted text.
- No more than one household per person.

**[James]**

- **No extra or named lists in the first version**, such as "Groceries" or "Garden". Each
  person has one private list and the household has one shared list. This is likely to
  change later.
- **No roles or permissions in the first version.** Every member can change anything on
  the shared list. This is likely to change later.
- **No highlighting of shared todos you haven't seen yet**, for now.
- **No moving a todo between a private list and the shared list**, for now. It may be
  added later.

## Open questions

All answered. Both "to confirm" readings below (questions 4 and 6) were accepted when Gate
1 was approved.

1. ~~**Reaching it from a phone.**~~ **Answered [James]:** a web app reachable over the home
   network. Cloud hosting may come later.
2. ~~**Joining a household.**~~ **Answered [James]:** by email invite. For children, a parent
   sets up their account through the normal flow, or the child waits until they are old
   enough to use email.
3. ~~**How many lists.**~~ **Answered [James]:** one private list per person and one shared
   list per household for now. This is likely to change later.
4. ~~**Who can do what on the shared list.**~~ **Answered [James]:** anyone, for now. This
   is likely to change later. *Claude's reading, to confirm:* "anyone" also means the
   household has no owner or admin, so any member can invite people too.
5. ~~**Seeing who added what.**~~ **Answered [James]:** show who added a shared todo. No
   highlighting of new todos for now.
6. ~~**Completed todos.**~~ **Answered [James]:** a ticked-off todo can be unticked.
   *Still open:* whether it stays visible and crossed out (the **[proposed]** default
   above), moves to a done section, or disappears.
7. ~~**The timestamp.**~~ **Answered [James]:** it is the creation date.
8. ~~**Moving todos.**~~ **Answered [James]:** no, for now. It may be added later.
9. ~~**Name.**~~ **Answered [James]:** yes, "household task tracker" is the working name.

## Amendments after approval

### A1 (2026-12-13): invites are copyable links in the first version

**[James]** During Gate 2, James chose a copyable invite link for the first version
instead of sending email. The app only runs on the home network, and sending real email
would need an email account to be configured.

What changes for a person: the inviter creates an invite in the app, copies the one-time
link, and sends it however they like, for example by text message. The invited person opens
the link, registers, and joins the household. The app itself sends no email. Sending
invites by email may come later.

This amends "invite family members to the household by email" in *What it does*, step 4 in
*What success looks like*, and screen 3. **Confirmed by James on 2026-12-13, as part of
approving Gate 2 (decision 1).**

### A2 (2026-12-13): recovering from mistakes, and a private list from day one

**[James]** Approved as part of Gate 2 (decisions 4 and 5). What changes for a person:

- **Your private list exists as soon as you register.** You can use it before you create
  or join a household.
- **Any member can see pending invites and revoke one.** A link sent to the wrong person
  can be cancelled.
- **An invite link expires after 48 hours** and works once.
- **Any member can remove a member, and anyone can leave.** Leaving never touches your
  private list.
- **A forgotten password is reset by James on the host machine**, using a small admin
  command. There is no "forgot password" link in the app, because the app sends no email.

These are consistent with "no roles or permissions in the first version": every member can
do every action above.
