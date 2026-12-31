export type NoteColor = 'sticky' | 'blush' | 'sky' | 'mint';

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

export interface Principle {
	title: string;
	body: string;
}

/** Something she said on X, quoted here and linked to the original post. */
export interface Said {
	text: string;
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
	/** Featured image for link previews. Blank means: use the first photo in the article. */
	image: string;
	/** Markdown */
	body: string;
	status: PostStatus;
}

export interface Content {
	profile: Profile;
	links: LinkItem[];
	deskNotes: DeskNote[];
	principles: Principle[];
	disclaimer: string;
	said: Said[];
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
