import type { Content } from './types';

/**
 * Seed content. The admin dashboard writes over this in data/content.json;
 * anything missing there falls back to what is here.
 */
export const defaultContent: Content = {
	profile: {
		name: 'Oyinkansola Badejo',
		shortName: 'Oyinkan',
		// *word* is highlighted in crayon, _word_ is underlined
		tagline: 'Finance, maths and _dogs._ Chasing *alpha* for the life of my dreams.',
		intro: [
			'I studied English and Literature, then fell for finance and maths. These days I am a CFA Level II candidate, and I write about money, numbers and building a life on purpose.',
			'This is where I think out loud. Also: dogs.'
		],
		location: 'Lagos',
		timezone: 'Africa/Lagos',
		photo: '',
		email: 'hello@example.com',
		accent: '#1f3fd1'
	},
	links: [
		{ label: 'X', url: 'https://x.com/oyinkanbadejo' },
		{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/oyinkansola-badejo-a5b8a0267/' }
	],
	deskNotes: [
		{ text: 'FV = PV(1+r)ⁿ  money today, grown up.', color: 'sticky' },
		{ text: 'maths > vibes', color: 'sky' },
		{ text: 'invest in yourself first.', color: 'blush' }
	],
	cfa: {
		quote: 'When you’re born a Nigerian, education is not a choice, it is survival.',
		quoteSource: 'The first line of my CFA scholarship essay',
		milestones: [
			{
				label: 'Access Scholarship',
				date: 'Sep 2025',
				note: 'Awarded by CFA Institute.',
				stamp: 'Awarded',
				status: 'done'
			},
			{
				label: 'Level I',
				date: '2026',
				note: 'First attempt, while working full-time.',
				stamp: 'Passed',
				status: 'done'
			},
			{ label: 'Level II', date: '2027', note: 'locked in.', stamp: 'Passed', status: 'next' },
			{
				label: 'Level III',
				date: 'After that',
				note: 'One exam at a time.',
				stamp: 'Passed',
				status: 'later'
			}
		],
		habits: [
			'rewrite every formula in my own words',
			'lunch break = study break',
			'calculator app on the commute',
			'easy topics on tired weekdays. volume on weekends.',
			'a plan beats a 4-hour target',
			'delete twitter (for a while)'
		]
	},
	principles: [
		{
			title: 'Invest in yourself first.',
			body: 'Skills, certifications, health. The asset you fully control, with the best compounding I know.'
		},
		{
			title: 'Start early.',
			body: 'Time does more of the work than timing. Begin before the amounts feel impressive.'
		},
		{
			title: 'Don’t leave money asleep in the bank.',
			body: 'Idle cash quietly loses to inflation. Give every naira a job.'
		},
		{
			title: 'Hold something in dollars.',
			body: 'If you can afford to. In Nigeria, one dollar-denominated investment is a seatbelt.'
		},
		{
			title: 'Think in years, not days.',
			body: 'I prefer longer holds. The daily noise is rarely the story.'
		},
		{
			title: 'Know your alpha from your beta.',
			body: 'Beta is tracking the market. Alpha is a deliberate deviation in search of more. It is hard to earn consistently, which is exactly why it is worth understanding.'
		}
	],
	disclaimer:
		'None of this is investment advice. Understand your exposures and decide for yourself.',
	projects: [
		{
			title: 'Budget tracker',
			meta: 'Digital product',
			description: 'A simple budget tracker that has been downloaded thousands of times.',
			url: ''
		},
		{
			title: 'Naira Life',
			meta: 'Panel',
			description: 'Spoke about agency, leaving comfort zones and advocating for yourself.',
			url: ''
		},
		{
			title: 'Consulting',
			meta: 'Occasional',
			description: 'Helping teams think through digital investment products and distribution.',
			url: ''
		}
	],
	writing: {
		intro:
			'I write to think. Mostly about money, maths, and building a life on purpose. Expect drafts, half-formed ideas and the occasional rant.',
		// These three are starters written for her to replace or delete.
		posts: [
			{
				title: 'How I passed CFA Level I while working full-time',
				id: 'starter-1',
				slug: 'cfa-level-one-full-time',
				date: '2026-11-18',
				excerpt:
					'No four-hour study days. A plan, a calculator app, and a lot of sticky notes.',
				status: 'published',
				body: `I did not study four hours a day. I want to say that first, because every guide I read told me I had to.

What I had was a full-time job in Lagos, a commute, and a lunch break. So I built the plan around those.

## The rules I kept

- **Rewrite every formula in my own words.** If I could not explain it on a sticky note, I did not know it yet.
- **Lunch break is study break.** Forty focused minutes beats two tired hours at night.
- **Calculator app on the commute.** Traffic became practice time.
- **Easy topics on tired weekdays, volume on weekends.** Match the work to the energy you actually have.

## What I gave up

Weekends, mostly. And Twitter, for about six months. I do not think the second one cost me anything.

> Consistency and a plan will beat a heroic target you cannot keep.

That is the whole method. It is not clever, and it worked.`
			},
			{
				title: 'Alpha, beta, and why I still chase the hard one',
				id: 'starter-2',
				slug: 'alpha-and-beta',
				date: '2026-10-02',
				excerpt: 'Beta is what the market hands you. Alpha is what you earn on top. One of them is much harder.',
				status: 'published',
				body: `**Beta** is the return you get for simply showing up: you buy the market, and you get what the market gives.

**Alpha** is whatever you earn above that. It only exists if you deliberately do something different from the market, and turn out to be right.

## Why it is hard

Everyone is looking at the same information. For you to earn alpha, someone else has to be wrong, and they are trying just as hard as you are.

That is why earning it *consistently* is rare, and why I think it is worth understanding even if you never try.

## The same idea, outside investing

Doing what everyone else does gets you the average result. That is not an insult, the average is often fine. But the life I want is not the average one, so some part of what I do has to be a deliberate deviation.

None of this is investment advice. Understand your exposures and decide for yourself.`
			},
			{
				title: 'Start before the amounts feel impressive',
				id: 'starter-3',
				slug: 'start-early',
				date: '2026-08-21',
				excerpt: 'Time does more of the work than timing. The maths is almost unfair.',
				status: 'published',
				body: `Here is a sum I think about a lot.

Put away ₦50,000 a month from age 25 to 60 at 15% a year and you end with roughly ₦734 million. Wait until 35 and you end with about ₦162 million.

Same monthly amount. Ten years later. **Four and a half times less.**

## Why

Compounding is not a straight line. The money you put in first has the longest time to grow, so the early years quietly matter the most.

## What to do with that

Start with whatever amount you have. The size of the first contribution matters far less than the date of it.

You can play with these numbers on the [home page](/#maths).`
			}
		]
	},
	about: {
		note: 'Work in progress. I have not figured out what I want to say here yet. I will get to it.',
		todo: ['figure out what to say about myself', 'say it', 'procrastinate a little first']
	},
	contact: {
		note: 'Money, maths, dogs or a decent treasure hunt. I am happy to talk about any of them, and I read everything.'
	}
};
