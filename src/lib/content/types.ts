export type NoteColor = 'sticky' | 'blush' | 'sky' | 'mint';
export type MilestoneStatus = 'done' | 'next' | 'later';

export interface Profile {
	name: string;
	shortName: string;
	tagline: string;
	intro: string[];
	location: string;
	timezone: string;
	photo: string;
	email: string;
	accent: string;
}

export interface LinkItem {
	label: string;
	url: string;
}

export interface Milestone {
	label: string;
	date: string;
	note: string;
	/** Word inked onto the ticket once it is done, e.g. PASSED. */
	stamp: string;
	status: MilestoneStatus;
}

export interface Principle {
	title: string;
	body: string;
}

export interface Project {
	title: string;
	meta: string;
	description: string;
	url: string;
}

export interface DeskNote {
	text: string;
	color: NoteColor;
}

export type PostStatus = 'published' | 'draft';

export interface Post {
	/** Stable handle for the editor; never shown publicly. */
	id: string;
	title: string;
	/** The last part of the address: /writing/<slug>. Made from the title when left empty. */
	slug: string;
	/** YYYY-MM-DD */
	date: string;
	excerpt: string;
	/** Markdown */
	body: string;
	status: PostStatus;
}

export interface Content {
	profile: Profile;
	links: LinkItem[];
	deskNotes: DeskNote[];
	cfa: {
		quote: string;
		quoteSource: string;
		milestones: Milestone[];
		habits: string[];
	};
	principles: Principle[];
	disclaimer: string;
	projects: Project[];
	writing: {
		intro: string;
		posts: Post[];
	};
	about: {
		note: string;
		todo: string[];
	};
	contact: {
		note: string;
	};
}
