export type GuideSection = {
  heading: string;
  paragraphs: string[];
  checklist?: string[];
};
export type Guide = {
  slug: string;
  title: string;
  summary: string;
  sections: GuideSection[];
};
export const GUIDE_PUBLISHED = '2026-11-30';
export const guides: Guide[] = [
  {
    slug: 'planning-a-college-event',
    title: 'How to plan a college event people can actually attend',
    summary:
      'Turn an idea into a clear brief, a workable schedule, and an event page that answers students’ real questions.',
    sections: [
      {
        heading: 'Start with a decision, not a poster',
        paragraphs: [
          'Before choosing a theme, write down who the event is for and what a participant should leave with. “A coding session for first-year students who have never used Git” is easier to plan than “a massive tech event.” The specific version tells you which equipment, explanation, and support the audience needs.',
          'Put the brief in one shared document. Include the proposed date, expected format, owner, venue constraints, and the one thing that would make the event worth attending. Ask the college or venue contact which approvals are required before announcing anything. A date on a poster is a commitment; a tentative booking is not.',
        ],
        checklist: [
          'Name one person who can make the final scheduling decision.',
          'Confirm room access, capacity, equipment, and the actual booking window.',
          'Check examinations, college programmes, and organizer availability before publishing.',
        ],
      },
      {
        heading: 'Work backwards from arrival time',
        paragraphs: [
          'A useful runbook includes setup, doors opening, the first activity, breaks, the final activity, and clearing the venue. Assign owners to transitions, not just sessions. Someone must welcome a speaker, change a laptop connection, and explain a delayed start while another person manages entry.',
          'For a hypothetical two-hour workshop, write a first version with arrival and setup outside the teaching block. Then ask a volunteer to walk through it as a student. Where would they wait? When would they ask for help? What happens if a participant arrives late? This rehearsal often reveals missing instructions more quickly than another planning meeting.',
        ],
      },
      {
        heading: 'Make the public page a reliable source',
        paragraphs: [
          'Publish the name, organizer, date, venue, format, eligibility, registration deadline, and a contact method. Explain what is included and what participants must bring. If a detail is unconfirmed, say that plainly instead of filling the space with promotional language.',
          'Keep changes in one place. When a venue or time changes, update the event page first, then send a short correction that points to it. A screenshot of an old poster can circulate long after the plan changes. Include the new detail in the message itself so students do not have to guess what changed.',
        ],
      },
      {
        heading: 'Define completion before the event begins',
        paragraphs: [
          'Decide how you will record registration, check-in, feedback, expenses, and any promised materials. A registration count describes interest; it does not establish attendance. Keep those measures separate in the final report.',
          'After the event, record what happened, what changed from the plan, and what the next team should reuse. Save the final runbook alongside the original brief. The difference between those documents is often the most useful resource your club produces.',
        ],
        checklist: [
          'Give each open task an owner and due date.',
          'Write a contingency for one likely disruption, such as an absent speaker.',
          'Prepare a short feedback question tied to the original objective.',
        ],
      },
    ],
  },
  {
    slug: 'college-event-budget',
    title: 'A college event budget that does not lose the small costs',
    summary:
      'A practical way to separate estimates, approvals, payments, and the final amount spent.',
    sections: [
      {
        heading: 'Keep four amounts separate',
        paragraphs: [
          'For every item, record the estimate, the approved limit, the amount committed, and the amount paid. These numbers answer different questions. A quote does not mean a purchase was approved, and an approved purchase does not mean the supplier has been paid.',
          'Use a row for each cost rather than one broad “miscellaneous” figure. A workshop may need room equipment, extension leads, printing, water, transport, and supplies. Someone can own several rows, but each row should have a named person responsible for confirming the price and keeping evidence.',
        ],
        checklist: [
          'Suggested columns: item, quantity, quote date, supplier, owner, estimate, approved limit, committed, paid, evidence.',
          'Record whether a quote includes delivery and any other stated charges.',
          'Mark donated items separately so they are not counted as cash income.',
        ],
      },
      {
        heading: 'Make assumptions visible',
        paragraphs: [
          'Write the quantity assumption next to the cost. “Printing for the current registration estimate” is more useful than an unexplained total. If attendance changes, the organizer can see which costs change with it and which stay fixed.',
          'Compare quotes on the same basis. Equipment that comes with setup support is not directly comparable to equipment that someone must collect and install. Before approving a change, ask what new work the cheaper option creates. Record the decision so the next volunteer does not reopen it from an incomplete screenshot.',
        ],
      },
      {
        heading: 'Do not spend anticipated sponsorship',
        paragraphs: [
          'Keep proposed support, confirmed support, and money received in distinct states. A conversation with a potential sponsor is not available cash. Note what was promised in return, who confirmed it, and whether the college requires a particular approval or payment process.',
          'Use your institution’s purchasing and reimbursement rules. Before a volunteer pays personally, establish who can approve that expense, what evidence is needed, and when reimbursement can reasonably happen. If that process is unclear, resolve it before the purchase rather than asking the volunteer to take the uncertainty.',
        ],
      },
      {
        heading: 'Close the sheet while details are still fresh',
        paragraphs: [
          'Reconcile paid amounts with the evidence after the event. Identify remaining obligations explicitly; an unpaid invoice should not disappear because the programme finished. Separate an unused allocation from money that was actually returned.',
          'Write a short explanation for each material difference between the estimate and final spend. Was the quantity wrong, the scope changed, or a charge omitted from the quote? That explanation is more useful for the next event than a final total on its own.',
        ],
        checklist: [
          'List outstanding payments and the person following up.',
          'Store invoices and approval records where the authorized team can find them.',
          'Remove public access to sheets containing personal or payment details.',
        ],
      },
    ],
  },
  {
    slug: 'college-event-registration',
    title: 'Design a registration form students can finish confidently',
    summary:
      'Choose useful questions, explain approval states, and keep registration deadlines distinct from event dates.',
    sections: [
      {
        heading: 'Ask only what changes an organizer decision',
        paragraphs: [
          'Start with the operational reason for each question. If an answer will not change eligibility, communication, preparation, or access, consider leaving the question out. A long form can create more follow-up work when participants enter placeholders simply to get through it.',
          'Explain unfamiliar questions beside the field. If a workshop needs a laptop, ask about access to one and describe the consequence. Do not collect a long personal history when a clear yes/no question would resolve the same practical issue. Test the form on a narrow phone screen before sharing it.',
        ],
        checklist: [
          'Mark required questions consistently.',
          'Explain who is eligible before the first form field.',
          'Show the registration deadline and event date as separate details.',
        ],
      },
      {
        heading: 'Distinguish a request from an approved place',
        paragraphs: [
          'A submitted form may be a request, not a confirmed seat. Tell applicants which state they are in and what happens next. If organizers review applications, say that before submission and explain where the student can check the result.',
          'Use status messages that answer a question. “Approval pending” tells a student the organizer is reviewing the request. “Payment under review” says a different check is outstanding. Neither should be presented as proof that entry is confirmed. Avoid asking students to infer the state from a disabled button or a missing QR code.',
        ],
      },
      {
        heading: 'Set a deadline you can maintain',
        paragraphs: [
          'Choose when applications open, when they close, and whether capacity can close them earlier. Use an explicit date and time zone when communicating a precise cutoff. “Tonight” becomes ambiguous when a message is forwarded or read the next morning.',
          'If you extend the deadline, update the source event page and send a correction that includes the new date. Do not leave two registration links with different rules in circulation. For a capacity-limited event, decide how duplicate registrations, withdrawals, and waiting participants will be handled before opening the form.',
        ],
      },
      {
        heading: 'Rehearse the full student journey',
        paragraphs: [
          'Ask someone outside the organizing team to open the event, read eligibility, submit a test request in an appropriate test environment, and find the next-step message. Have them explain what they think they have obtained. If they say “a confirmed ticket” when the process only accepted an application, revise the wording.',
          'After registration closes, keep the event information readable but stop inviting new RSVPs. Students may still need the venue, schedule, or contact details. A closed registration period is a reason to change the action label, not necessarily a reason to delete the whole event.',
        ],
        checklist: [
          'Check duplicate submission behavior.',
          'Check pending, declined, and approved messages separately.',
          'Verify that a link shared from a club card opens the intended event.',
        ],
      },
    ],
  },
  {
    slug: 'event-check-in-runbook',
    title: 'A calmer check-in desk for your next college event',
    summary:
      'Prepare volunteers, separate entry checks from support, and keep a clear record of actual attendance.',
    sections: [
      {
        heading: 'Choose what a successful check means',
        paragraphs: [
          'Before the doors open, agree which registration and payment states permit entry. Volunteers should not have to invent a rule for an approval-pending ticket while a queue grows behind the student. Keep the organizer responsible for exceptions within reach of the desk.',
          'Use the event’s actual entry workflow. A QR code or a screenshot is a reference to a registration; the checking system must still determine whether it is valid for this event and whether it has already been used. Practice the ordinary cases with test records rather than a real participant’s ticket.',
        ],
        checklist: [
          'Test an approved ticket, a pending request, a declined request, and a repeat scan.',
          'Confirm which event the scanning device is checking.',
          'Give volunteers a route for escalating a record they cannot resolve.',
        ],
      },
      {
        heading: 'Separate a quick scan from a longer conversation',
        paragraphs: [
          'A student who cannot find a ticket should have a clear place to ask for help without blocking everyone who is ready. With a small team, that may mean one volunteer pauses the scan and another follows up nearby. The principle is to avoid turning every exception into a whole-queue discussion.',
          'Make the arrival instructions visible before the desk: which entrance to use, what to have ready, and where to ask for assistance. Ask volunteers to read those instructions as a first-time visitor. Familiarity with the campus can hide the very directions an outsider needs.',
        ],
      },
      {
        heading: 'Protect the attendance record',
        paragraphs: [
          'Use organizer-authorized devices and access. Do not leave exported participant lists on a shared public machine or project them where everyone in the queue can read personal details. Keep troubleshooting focused on the person in front of you.',
          'Plan for poor connectivity with the organizer before the event. If an approved backup process is needed, record its use and reconcile it later. Do not casually mark everyone as checked in just because the network is slow; that destroys the distinction between a registration and a visit.',
        ],
      },
      {
        heading: 'End the desk shift deliberately',
        paragraphs: [
          'Record the handover when volunteers change. Note unresolved cases, equipment issues, and any manual records that need reconciliation. A new volunteer should know which procedure is current without searching several group chats.',
          'After closing, compare the registration total with actual check-ins and explain any known gaps. A recap can say both numbers without treating them as interchangeable. Store only what the club needs for its legitimate follow-up and use the institution’s process for handling participant records.',
        ],
        checklist: [
          'Return borrowed devices and remove temporary access.',
          'Reconcile any authorized manual check-ins.',
          'Share aggregate attendance in the recap, not a public participant spreadsheet.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-a-college-club',
    title: 'How to choose a college club without signing up for everything',
    summary:
      'Compare the work, time commitment, and learning environment behind a club’s public description.',
    sections: [
      {
        heading: 'Start with a small personal objective',
        paragraphs: [
          'Choose something you want to try rather than an impressive label to add to a profile. You might want to speak in front of a group, help organize an event, learn a tool, or meet people who share an interest. That objective makes it easier to compare clubs that otherwise all sound exciting.',
          'Leave room for exploration. You do not need a fixed career plan to attend an introductory session. The useful question is whether the club offers a manageable next step and a welcoming way to learn what participation actually involves.',
        ],
      },
      {
        heading: 'Look at activities, not just announcements',
        paragraphs: [
          'Read recent event descriptions and ask what members did during preparation. A club may organize workshops, performances, discussions, competitions, or community projects; the day-to-day work can differ substantially from the headline.',
          'Ask a member to describe a typical week and a busy week. Find out which tasks new members can take on and who answers questions. A public page can help you discover the club, but a conversation about its working habits is often the most useful part of the decision.',
        ],
        checklist: [
          'What would I do in my first month?',
          'How often are meetings held, and which are required?',
          'What changes around events and examinations?',
        ],
      },
      {
        heading: 'Check the commitment before accepting a role',
        paragraphs: [
          'Be honest about your timetable. One role you can carry through is usually easier to learn from than several roles you continually miss. Ask whether you can begin with a limited task or attend an open activity before committing to an organizing position.',
          'Clarify any stated eligibility, selection steps, costs, equipment, and attendance expectations. If these are not written down, ask the organizer to explain them before you agree. Treat pressure to decide immediately as a reason to slow down and understand the commitment.',
        ],
      },
      {
        heading: 'Review the fit after a real task',
        paragraphs: [
          'After your first activity, compare the experience with your objective. Did you get a chance to contribute? Were instructions clear? Could you ask for help? Were deadlines and responsibilities discussed in a way you could realistically follow?',
          'You can change direction. Thank the team, explain what you can complete, and hand over any task you already accepted. A thoughtful exit protects the people relying on you and makes space for a club that fits your interests and schedule better. Keep your profile accurate about memberships and work you actually completed.',
        ],
        checklist: [
          'Write down one thing learned and one thing you want to try next.',
          'Ask for feedback on a specific contribution.',
          'Avoid treating membership alone as proof of a skill or completed project.',
        ],
      },
    ],
  },
  {
    slug: 'club-recruitment-plan',
    title: 'A clearer recruitment plan for a college club',
    summary:
      'Define roles, explain selection, and give applicants a useful answer instead of an indefinite wait.',
    sections: [
      {
        heading: 'Recruit for work you can explain',
        paragraphs: [
          'List the tasks the club needs help with before writing role names. “Coordinate room bookings and maintain the event runbook” gives an applicant more information than “operations ninja.” Describe the expected time commitment and who will support a new member.',
          'Separate skills needed on day one from skills the club can teach. If you welcome beginners, make that visible in both the announcement and the selection process. A beginner-friendly poster followed by an unexplained expert task creates frustration for everyone.',
        ],
      },
      {
        heading: 'Publish a simple selection outline',
        paragraphs: [
          'Tell students who can apply, what they need to submit, what happens after submission, and when to expect an answer. If there is an interview or sample task, explain its purpose and how long it is expected to take.',
          'Choose selection criteria before seeing applications. Keep the task relevant to the role and reasonable for the stated audience. If college rules govern membership or selection, establish those rules with the responsible person before opening recruitment. Do not change the criteria midway without explaining the change to applicants.',
        ],
        checklist: [
          'Role or activity description.',
          'Eligibility and any required equipment.',
          'Submission deadline and expected response date.',
          'A contact for accessibility or process questions.',
        ],
      },
      {
        heading: 'Give status updates that mean something',
        paragraphs: [
          'An application acknowledgement should say that the form arrived, not imply acceptance. When an application moves to another step, tell the student what they need to do and by when. If the team needs longer, send a revised timeline instead of leaving the original date unexplained.',
          'Keep applicant information available only to the people who need it for selection. Share public aggregate interest if useful, but avoid posting named application results or personal answers without an appropriate reason and process. A club can communicate clearly without turning its review sheet into a public document.',
        ],
      },
      {
        heading: 'Treat onboarding as part of recruitment',
        paragraphs: [
          'A successful applicant needs a first contact, a first meeting, and a small initial task. Explain where official updates live and how to ask for help. A welcome message with no next step can leave a new member technically admitted but practically disconnected.',
          'For applicants who are not selected, provide a respectful result and any genuine next opportunity, such as an open event. Do not promise another selection round unless the club actually intends to run one. Review the recruitment afterward: which instructions caused questions, and which parts of onboarding were repeated manually?',
        ],
        checklist: [
          'Assign an onboarding owner.',
          'Prepare a short explanation of current projects and working norms.',
          'Archive the announcement when recruitment closes or update its action clearly.',
        ],
      },
    ],
  },
  {
    slug: 'hackathon-organizer-checklist',
    title: 'The decisions to settle before announcing a college hackathon',
    summary:
      'A practical organizer checklist for tracks, team rules, submissions, judging, and participant communication.',
    sections: [
      {
        heading: 'Make the format understandable',
        paragraphs: [
          'Explain whether the hackathon is online, in person, or split across rounds. State team-size rules, eligibility, dates, and what participants are expected to submit. If there is a preliminary round, distinguish qualifying for the final from registering interest.',
          'Choose tracks that you can support with a clear problem statement and relevant reviewers. A long list of fashionable technologies is not a substitute for explaining the problem participants should solve. Give examples of acceptable scope without presenting a suggested solution as the only valid approach.',
        ],
      },
      {
        heading: 'Write rules participants can apply',
        paragraphs: [
          'Set out the policy for prior work, external assets, collaboration, and tools before the event. Ask participants what evidence of their work they should retain. The organizing team should be able to answer common questions consistently rather than issuing a different rule in every chat.',
          'Define the submission format and deadline with a time zone. Test the submission route with a sample project. A rule that demands a video, repository, slide deck, and live deployment may fail for reasons unrelated to the project if the upload path or access settings are unclear.',
        ],
        checklist: [
          'Required submission links and allowed file formats.',
          'Repository or demo access expectations.',
          'How to report a submission problem before the cutoff.',
          'Who decides an exception and how that decision is recorded.',
        ],
      },
      {
        heading: 'Prepare judges and transitions',
        paragraphs: [
          'Share the scoring criteria and session format with judges in advance. Allocate time for setup, demonstration, questions, and transitions. If several panels are involved, discuss how scores will be compared and who checks the final result.',
          'Tell teams what to expect during judging. Decide how you will handle an inaccessible demo, a missing team member, or a schedule overrun. The aim is a process that the organizers can explain afterward, rather than a last-minute sequence determined by whichever team happens to be ready.',
        ],
      },
      {
        heading: 'Make the follow-up deliverable',
        paragraphs: [
          'Confirm prizes and sponsor commitments before advertising them as certain. Be precise about what is offered, any stated conditions, and how winners will receive it. If a benefit is still being discussed, do not put it on the poster as an established prize.',
          'After results, publish the actual outcome with permission for any named quotes or images. Provide promised certificates, feedback, or project links through the agreed channel. Finish with a short organizer retrospective while the submission and judging issues are still fresh.',
        ],
        checklist: [
          'Verify the final event page before promotion.',
          'Assign one owner for participant questions.',
          'Keep a versioned runbook and a record of rule changes.',
        ],
      },
    ],
  },
  {
    slug: 'campus-event-promotion',
    title: 'Promote a campus event without making every message urgent',
    summary:
      'Build a useful announcement, choose a sensible reminder schedule, and measure interest honestly.',
    sections: [
      {
        heading: 'Write the useful version first',
        paragraphs: [
          'A student should be able to tell what the event is, who it is for, when and where it happens, and what to do next. Write that version before adding a slogan. If the message cannot explain the benefit without “biggest,” “exclusive,” or “unmissable,” the offer probably needs a clearer description.',
          'Use a stable event link for the full details. Include important changes in the message itself as well as updating the page. A forwarded poster is difficult to correct, while a maintained event page can remain the source of truth.',
        ],
      },
      {
        heading: 'Give each reminder a job',
        paragraphs: [
          'An opening announcement introduces the event. A later message can answer the most common question, explain a useful session, or give a real deadline reminder. Repeating the same urgent copy gives recipients no new reason to pay attention.',
          'Plan the audience as carefully as the wording. A campus-wide message may suit a broadly relevant announcement, while a specialist workshop may be more useful to interested students or a club. Use the notification preferences and permissions available in your communication tools; do not treat every registered account as an unlimited marketing list.',
        ],
        checklist: [
          'Opening announcement: value, eligibility, date, venue, link.',
          'Clarification: answer a question applicants actually asked.',
          'Final reminder: an accurate cutoff and the intended next step.',
          'Change notice: state exactly what changed and who it affects.',
        ],
      },
      {
        heading: 'Keep deadlines and claims verifiable',
        paragraphs: [
          'Replace relative phrases with dates when a message may be forwarded. If registration closes before the event, show both dates. Do not advertise a scarcity claim unless you can check it, and do not reuse an old poster whose capacity or prize details are no longer correct.',
          'Get permission to use named testimonials, photographs, or partner marks through your club’s normal process. Where an image is illustrative, do not present it as a photograph of the announced event. An honest description is easier to maintain than a campaign built around claims the organizer cannot support.',
        ],
      },
      {
        heading: 'Measure different steps separately',
        paragraphs: [
          'A link opening, an application, an approved registration, and a check-in describe different actions. Keep those totals separate in the report. A push provider accepting a message is also not proof that every recipient saw it on a phone.',
          'Choose one change for the next campaign based on the evidence. If students opened the page but repeatedly asked about eligibility, improve the page before sending more reminders. If registrations were healthy but attendance was low, investigate timing and arrival instructions rather than declaring the promotion unsuccessful.',
        ],
        checklist: [
          'Record the source and definition of each metric.',
          'Avoid counting repeated visits as distinct participants.',
          'Keep personal recipient lists out of public reports.',
        ],
      },
    ],
  },
  {
    slug: 'writing-an-event-recap',
    title: 'Write an event recap with evidence, not invented highlights',
    summary:
      'A reusable structure for reporting what happened, crediting contributors, and preserving useful learning.',
    sections: [
      {
        heading: 'Collect the record before writing the story',
        paragraphs: [
          'Gather the final programme, the actual date and venue, the organizer names, attendance records, and any approved photographs or quotes. Mark what is confirmed and what is still being checked. It is better to omit an unverified number than turn an estimate into a permanent public claim.',
          'Keep registration and check-in counts distinct. If you only have a registration total, describe it that way. Do not call every registration an attendee or infer satisfaction from a room photograph. A useful recap can be specific about the activity without attaching a large number to it.',
        ],
      },
      {
        heading: 'Describe a few real moments clearly',
        paragraphs: [
          'Explain what participants did. For a workshop, describe the exercise, the material covered, and the output participants worked toward. For a discussion, summarize the main questions and differing points raised without putting words in a speaker’s mouth.',
          'A short, accurate account of one session is often more valuable than a paragraph of praise for the whole event. If you include a quote, check the wording and attribution with the person responsible for approving its use. If no quote is available, write your own summary and identify it as the organizer’s account.',
        ],
        checklist: [
          'What was the event trying to do?',
          'What activities actually took place?',
          'What changed from the announced programme?',
          'What evidence supports the stated outcome?',
        ],
      },
      {
        heading: 'Credit people and preserve the useful links',
        paragraphs: [
          'Name the organizing club, relevant contributors, and confirmed partners accurately. Link to public slides, project pages, or resources only when the owner has agreed to share them. An internal folder with open permissions is not automatically a suitable public resource.',
          'Use image captions to add context: which activity is shown, when it happened, and who supplied the image where appropriate. Avoid captions that identify people without a reason. Select a few relevant images rather than filling the article with repeated photos that say little about the event.',
        ],
      },
      {
        heading: 'End with the lesson for the next organizer',
        paragraphs: [
          'Include a practical lesson: an arrival instruction that worked, a schedule change that helped, or an equipment check that should happen earlier next time. Explain the context so another club can judge whether the lesson applies to its event.',
          'Before publishing, have someone compare the recap against the final runbook and records. Correct errors in the public article if new information emerges. This guide is a template for a real recap, not evidence that any particular Zynvo event achieved the examples described here.',
        ],
        checklist: [
          'Verify dates, names, links, and metric definitions.',
          'Remove unsupported superlatives and placeholder quotes.',
          'Include a contact route for corrections.',
        ],
      },
    ],
  },
  {
    slug: 'college-club-handover',
    title: 'A college club handover that survives the next semester',
    summary:
      'Transfer responsibilities, access, and context so the next team can operate without guessing.',
    sections: [
      {
        heading: 'Hand over decisions as well as documents',
        paragraphs: [
          'A folder full of files does not tell the next team which programme is confirmed, which supplier is still waiting, or why a decision was made. Start with a short status document that separates active work, completed work, and ideas that were never approved.',
          'For each active project, list the current owner, the next action, the due date, the relevant college contact, and any commitment already made. Include the latest source documents rather than several unlabeled versions of a poster or budget.',
        ],
        checklist: [
          'Current programme calendar and confirmed bookings.',
          'Outstanding payments or promised deliverables.',
          'Open applications, registrations, and participant questions.',
          'Decision log with dates and responsible people.',
        ],
      },
      {
        heading: 'Make access transfer deliberate',
        paragraphs: [
          'List the accounts and tools the club uses: its event platform, shared documents, email, social channels, and any design or ticketing tools. Identify the owner of each account and use the service’s supported ownership or administrator process.',
          'Do not put passwords, bot tokens, or recovery codes in a public handover document or group announcement. Work with the authorized account owner and the college’s process. After the new team confirms access, remove permissions that outgoing members no longer need, without accidentally deleting shared records.',
        ],
      },
      {
        heading: 'Preserve enough evidence to repeat an event',
        paragraphs: [
          'For a recurring programme, save the final brief, runbook, budget reconciliation, and an honest retrospective. Record the lead time for approvals and equipment, not just the visible event date. Explain which arrangements were one-off favors so the next team does not treat them as guaranteed resources.',
          'Keep public content separate from operational records. A published recap can remain visible while a participant spreadsheet requires limited access. Describe the institution’s process for retaining or disposing of personal records rather than giving the next team an unexplained copy of everything.',
        ],
      },
      {
        heading: 'Finish with a practical walkthrough',
        paragraphs: [
          'Ask an incoming organizer to find a past event, identify the current contact, locate the latest budget, and explain the next pending task. Their questions reveal gaps that a ceremonial handover meeting can miss.',
          'Agree a short, realistic transition period and a named contact for remaining questions. Record when responsibility changes. The outgoing team should not silently remain the only people who can approve an event or access a key account after the new team has started working.',
        ],
        checklist: [
          'Verify incoming administrators can perform the tasks their roles require.',
          'Update public organizer information and outdated recruitment messages.',
          'Record which transfers are complete and which still need action.',
        ],
      },
    ],
  },
];
