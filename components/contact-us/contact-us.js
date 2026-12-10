(RaiselyComponents, React) => {
	const { useState, useEffect, useRef, useMemo } = React;
	const { css } = RaiselyComponents;

	/* ------------------------------------------------------------------ *
	 * DEFAULTS — every value can be overridden from the page editor
	 * (see contact-us.json). Contact details below are placeholders.
	 * ------------------------------------------------------------------ */
	const defaults = {
		eyebrow: 'Contact us',
		heading: 'We’d love to hear from you',
		intro:
			'Questions about fundraising, your swim, donations or Designerds House? Send us a message and a real person from the Swim for Kids team will get back to you.',
		email: 'hello@swimforkids.example',
		phone: '1300 555 019',
		address: 'Designerds House, 12 Harbour Street, Melbourne VIC 3000',
		mapUrl: 'https://maps.google.com/?q=Melbourne+VIC+3000',
		hoursNote: 'Mon–Fri, 9am–5pm (AEST)',
		formTitle: 'Send us a message',
		formIntro: 'Pick a topic so we can point you to the right person.',
		successTitle: 'Thanks — message sent!',
		successText:
			'We’ve received your message and will reply within 1–2 business days. Keep an eye on your inbox (and your junk folder, just in case).',
		facebookUrl: 'https://facebook.com',
		instagramUrl: 'https://instagram.com',
		linkedinUrl: 'https://linkedin.com',
		faqHeading: 'Quick answers',
		faq1Q: 'How quickly will I get a reply?',
		faq1A:
			'We aim to respond to every message within 1–2 business days. During November, our busiest month, it can occasionally take a little longer.',
		faq2Q: 'I need help with my fundraising page',
		faq2A:
			'Choose “Fundraising help” in the form and tell us what you’re stuck on. You can also log in to your dashboard to update your page, goal and story at any time.',
		faq3Q: 'Can I get a receipt for my donation?',
		faq3A:
			'Yes — tax receipts are emailed automatically after every eligible donation. If you can’t find yours, choose “Donations” and include the email you donated with.',
		faq4Q: 'Can my workplace or school take part?',
		faq4A:
			'Absolutely. Group and corporate teams are very welcome — choose “Teams & corporate” and we’ll help you set up a team page and share ideas to get everyone involved.',
	};

	const TOPICS = [
		{
			id: 'general',
			label: 'General',
			hint: 'Tell us how we can help…',
		},
		{
			id: 'fundraising',
			label: 'Fundraising help',
			hint: 'What are you stuck on? e.g. editing my page, setting a goal, sharing my link…',
		},
		{
			id: 'donations',
			label: 'Donations',
			hint: 'Include the email used to donate and roughly when you gave, so we can find it fast…',
		},
		{
			id: 'teams',
			label: 'Teams & corporate',
			hint: 'Tell us about your workplace, school or group and roughly how many people are swimming…',
		},
		{
			id: 'media',
			label: 'Media',
			hint: 'Share your outlet, deadline and what you’re working on…',
		},
	];

	const MAX_MESSAGE = 500;
	const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

	/* ------------------------------------------------------------------ *
	 * Helpers
	 * ------------------------------------------------------------------ */

	/** Open Mon–Fri 9–5 Melbourne time. Returns null if Intl isn't usable. */
	const getOpenState = () => {
		try {
			const parts = new Intl.DateTimeFormat('en-AU', {
				timeZone: 'Australia/Melbourne',
				weekday: 'short',
				hour: 'numeric',
				hour12: false,
			}).formatToParts(new Date());
			const day = parts.find((p) => p.type === 'weekday').value;
			let hour = parseInt(parts.find((p) => p.type === 'hour').value, 10);
			if (hour === 24) hour = 0;
			return (
				['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) &&
				hour >= 9 &&
				hour < 17
			);
		} catch (e) {
			return null;
		}
	};

	const copyText = async (text) => {
		try {
			if (navigator.clipboard && navigator.clipboard.writeText) {
				await navigator.clipboard.writeText(text);
				return true;
			}
		} catch (e) {
			/* fall through to legacy path */
		}
		try {
			const el = document.createElement('textarea');
			el.value = text;
			el.setAttribute('readonly', '');
			el.style.position = 'fixed';
			el.style.opacity = '0';
			document.body.appendChild(el);
			el.select();
			const ok = document.execCommand('copy');
			document.body.removeChild(el);
			return ok;
		} catch (e) {
			return false;
		}
	};

	const validate = (v) => {
		const errors = {};
		if (!v.name.trim()) errors.name = 'Please tell us your name.';
		if (!v.email.trim()) errors.email = 'We need an email to reply to.';
		else if (!EMAIL_RE.test(v.email.trim()))
			errors.email = 'That email doesn’t look quite right.';
		if (!v.message.trim()) errors.message = 'Please add a message.';
		else if (v.message.trim().length < 10)
			errors.message = 'A little more detail will help us (10+ characters).';
		return errors;
	};

	/* ------------------------------------------------------------------ *
	 * Icons
	 * ------------------------------------------------------------------ */
	const Icon = ({ name }) => {
		const paths = {
			mail: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1.5 2v.4l7.5 5 7.5-5V7h-15zm15 2.8-7.1 4.7a.8.8 0 0 1-.9 0L4.5 9.8V17h15V9.8z',
			phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2z',
			pin: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
			copy: 'M9 3h9a2 2 0 0 1 2 2v11h-2V5H9V3zM6 7h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm0 2v10h9V9H6z',
			check: 'M9.2 16.6 4.9 12.3l-1.4 1.4 5.7 5.7L20.5 8.1l-1.4-1.4z',
			send: 'M2.5 20.5 22 12 2.5 3.5l-.01 6.6L16 12 2.49 13.9z',
			chevron: 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z',
			facebook:
				'M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4A21 21 0 0 0 14.3 4c-2.3 0-3.8 1.4-3.8 3.9v2.6H8v3h2.5V21h3z',
			instagram:
				'M7.8 3h8.4A4.8 4.8 0 0 1 21 7.8v8.4a4.8 4.8 0 0 1-4.8 4.8H7.8A4.8 4.8 0 0 1 3 16.2V7.8A4.8 4.8 0 0 1 7.8 3zm0 1.8A3 3 0 0 0 4.8 7.8v8.4a3 3 0 0 0 3 3h8.4a3 3 0 0 0 3-3V7.8a3 3 0 0 0-3-3H7.8zM12 7.7a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6zm0 1.8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm4.7-2.6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z',
			linkedin:
				'M5 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM3.4 9h3.2v11.5H3.4V9zm5.2 0h3.1v1.6h.05c.43-.8 1.5-1.9 3.1-1.9 3.3 0 3.9 2.2 3.9 5V20.5h-3.2v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.8H8.6V9z',
		};
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path fill="currentColor" d={paths[name]} />
			</svg>
		);
	};

	/* ------------------------------------------------------------------ *
	 * Styles (emotion) — brand tokens match the sfk-* stylesheet
	 * ------------------------------------------------------------------ */
	const ocean = '#0a5f6b';
	const oceanDeep = '#074852';
	const aqua = '#e6f4f6';
	const foam = '#f4fbfc';
	const lavender = '#7d6aa8';
	const lavenderSoft = '#f3eef8';
	const ink = '#1a2b32';
	const muted = '#4d6168';
	const line = 'rgba(10, 95, 107, 0.14)';
	const danger = '#c0392b';
	const success = '#1f8a5b';

	const styles = css`
		box-sizing: border-box;
		width: 100%;
		color: ${ink};

		*,
		*::before,
		*::after {
			box-sizing: border-box;
		}

		.cu__wrap {
			width: 100%;
			max-width: 1120px;
			margin: 0 auto;
			padding: 0 1.25rem;
		}

		/* ---------- Header ---------- */
		.cu__eyebrow {
			margin: 0 0 0.65rem;
			color: ${lavender};
			font-size: 0.8rem;
			font-weight: 700;
			letter-spacing: 0.1em;
			text-transform: uppercase;
		}
		.cu__title {
			margin: 0 0 0.85rem;
			color: ${ink};
			font-size: 1.9rem;
			line-height: 1.15;
			letter-spacing: -0.02em;
		}
		.cu__intro {
			max-width: 42rem;
			margin: 0 0 2.25rem;
			color: ${muted};
			font-size: 1.05rem;
			line-height: 1.65;
		}

		/* ---------- Layout ---------- */
		.cu__grid {
			display: grid;
			grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
			gap: 1.5rem;
			align-items: start;
		}
		.cu__side {
			display: grid;
			gap: 1rem;
		}

		/* ---------- Info cards ---------- */
		.cu__card {
			position: relative;
			display: flex;
			gap: 1rem;
			align-items: flex-start;
			padding: 1.25rem 1.25rem;
			background: #fff;
			border: 1px solid ${line};
			border-radius: 18px;
			box-shadow: 0 10px 28px rgba(7, 72, 82, 0.05);
		}
		.cu__icon {
			flex: 0 0 auto;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 2.75rem;
			height: 2.75rem;
			border-radius: 999px;
			background: linear-gradient(145deg, ${aqua}, ${lavenderSoft});
			color: ${oceanDeep};
		}
		.cu__icon svg {
			width: 1.3rem;
			height: 1.3rem;
		}
		.cu__card-body {
			min-width: 0;
			flex: 1 1 auto;
		}
		.cu__label {
			margin: 0 0 0.15rem;
			color: ${muted};
			font-size: 0.72rem;
			font-weight: 700;
			letter-spacing: 0.08em;
			text-transform: uppercase;
		}
		.cu__value {
			margin: 0;
			color: ${ink};
			font-size: 1.02rem;
			line-height: 1.45;
			font-weight: 600;
			overflow-wrap: anywhere;
		}
		.cu__value a {
			color: inherit;
			text-decoration: none;
			border-bottom: 1px solid rgba(10, 95, 107, 0.3);
		}
		.cu__value a:hover {
			color: ${ocean};
			border-bottom-color: ${ocean};
		}
		.cu__sub {
			margin: 0.25rem 0 0;
			color: ${muted};
			font-size: 0.9rem;
		}
		.cu__actions {
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			margin-top: 0.65rem;
		}

		.cu__pill {
			display: inline-flex;
			align-items: center;
			gap: 0.4rem;
			padding: 0.4rem 0.8rem;
			border: 1px solid ${line};
			border-radius: 999px;
			background: ${foam};
			color: ${oceanDeep};
			font: inherit;
			font-size: 0.82rem;
			font-weight: 600;
			line-height: 1;
			text-decoration: none;
			cursor: pointer;
			transition:
				background 0.2s ease,
				color 0.2s ease,
				border-color 0.2s ease,
				transform 0.2s ease;
		}
		.cu__pill svg {
			width: 0.95rem;
			height: 0.95rem;
		}
		.cu__pill:hover {
			background: ${oceanDeep};
			border-color: ${oceanDeep};
			color: #fff;
		}
		.cu__pill.is-done {
			background: ${success};
			border-color: ${success};
			color: #fff;
		}

		.cu__status {
			display: inline-flex;
			align-items: center;
			gap: 0.45rem;
			margin-bottom: 0.4rem;
			padding: 0.25rem 0.65rem;
			border-radius: 999px;
			font-size: 0.75rem;
			font-weight: 700;
			letter-spacing: 0.04em;
			text-transform: uppercase;
		}
		.cu__status::before {
			content: '';
			width: 0.5rem;
			height: 0.5rem;
			border-radius: 50%;
			background: currentColor;
		}
		.cu__status.is-open {
			background: rgba(31, 138, 91, 0.12);
			color: ${success};
		}
		.cu__status.is-closed {
			background: rgba(77, 97, 104, 0.12);
			color: ${muted};
		}

		.cu__social {
			display: flex;
			align-items: center;
			gap: 0.6rem;
			padding: 0.25rem 0;
		}
		.cu__social-label {
			margin: 0 0.25rem 0 0;
			color: ${muted};
			font-size: 0.85rem;
			font-weight: 600;
		}
		.cu__social a {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 2.5rem;
			height: 2.5rem;
			border-radius: 50%;
			background: #fff;
			border: 1px solid ${line};
			color: ${oceanDeep};
			transition:
				background 0.2s ease,
				color 0.2s ease,
				transform 0.2s ease;
		}
		.cu__social a:hover {
			background: ${lavender};
			border-color: ${lavender};
			color: #fff;
			transform: translateY(-2px);
		}
		.cu__social svg {
			width: 1.15rem;
			height: 1.15rem;
		}

		/* ---------- Form panel ---------- */
		.cu__panel {
			padding: 1.75rem 1.5rem;
			background: #fff;
			border: 1px solid ${line};
			border-radius: 18px;
			box-shadow: 0 16px 40px rgba(7, 72, 82, 0.08);
		}
		.cu__panel-title {
			margin: 0 0 0.35rem;
			color: ${ink};
			font-size: 1.45rem;
			line-height: 1.2;
		}
		.cu__panel-intro {
			margin: 0 0 1.25rem;
			color: ${muted};
			line-height: 1.55;
		}

		.cu__chips {
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			margin: 0 0 1.25rem;
			padding: 0;
			border: 0;
		}
		.cu__chips legend {
			padding: 0;
			margin-bottom: 0.5rem;
			color: ${ink};
			font-size: 0.85rem;
			font-weight: 700;
		}
		.cu__chip {
			position: relative;
		}
		.cu__chip input {
			position: absolute;
			opacity: 0;
			inset: 0;
			width: 100%;
			height: 100%;
			margin: 0;
			cursor: pointer;
		}
		.cu__chip span {
			display: inline-block;
			padding: 0.5rem 0.95rem;
			border: 1px solid ${line};
			border-radius: 999px;
			background: ${foam};
			color: ${oceanDeep};
			font-size: 0.88rem;
			font-weight: 600;
			transition:
				background 0.2s ease,
				color 0.2s ease,
				border-color 0.2s ease,
				transform 0.2s ease;
		}
		.cu__chip:hover span {
			border-color: ${ocean};
		}
		.cu__chip input:checked + span {
			background: ${oceanDeep};
			border-color: ${oceanDeep};
			color: #fff;
		}
		.cu__chip input:focus-visible + span {
			outline: 3px solid rgba(125, 106, 168, 0.55);
			outline-offset: 2px;
		}

		.cu__row {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 1rem;
		}
		.cu__field {
			margin: 0 0 1rem;
		}
		.cu__field label {
			display: block;
			margin-bottom: 0.35rem;
			color: ${ink};
			font-size: 0.85rem;
			font-weight: 700;
		}
		.cu__input {
			display: block;
			width: 100%;
			padding: 0.75rem 0.9rem;
			border: 1.5px solid rgba(10, 95, 107, 0.25);
			border-radius: 12px;
			background: #fff;
			color: ${ink};
			font: inherit;
			font-size: 1rem;
			line-height: 1.4;
			transition:
				border-color 0.2s ease,
				box-shadow 0.2s ease;
		}
		textarea.cu__input {
			min-height: 9rem;
			resize: vertical;
		}
		.cu__input::placeholder {
			color: #8a9ba1;
		}
		.cu__input:hover {
			border-color: ${ocean};
		}
		.cu__input:focus {
			outline: none;
			border-color: ${ocean};
			box-shadow: 0 0 0 4px rgba(10, 95, 107, 0.15);
		}
		.cu__input[aria-invalid='true'] {
			border-color: ${danger};
		}
		.cu__input[aria-invalid='true']:focus {
			box-shadow: 0 0 0 4px rgba(192, 57, 43, 0.15);
		}
		.cu__error {
			margin: 0.35rem 0 0;
			color: ${danger};
			font-size: 0.85rem;
			font-weight: 600;
		}
		.cu__meta {
			display: flex;
			justify-content: space-between;
			gap: 1rem;
		}
		.cu__count {
			margin: 0.35rem 0 0 auto;
			color: ${muted};
			font-size: 0.8rem;
			font-variant-numeric: tabular-nums;
		}
		.cu__count.is-near {
			color: ${danger};
			font-weight: 700;
		}

		.cu__submit {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: 0.6rem;
			width: 100%;
			padding: 0.95rem 1.5rem;
			border: 0;
			border-radius: 999px;
			background: ${oceanDeep};
			color: #fff;
			font: inherit;
			font-size: 1rem;
			font-weight: 700;
			cursor: pointer;
			transition:
				background 0.2s ease,
				transform 0.2s ease,
				box-shadow 0.2s ease;
		}
		.cu__submit svg {
			width: 1.15rem;
			height: 1.15rem;
			transition: transform 0.25s ease;
		}
		.cu__submit:hover:not(:disabled) {
			background: ${ocean};
			box-shadow: 0 10px 24px rgba(7, 72, 82, 0.25);
			transform: translateY(-1px);
		}
		.cu__submit:hover:not(:disabled) svg {
			transform: translateX(3px);
		}
		.cu__submit:focus-visible {
			outline: 3px solid rgba(125, 106, 168, 0.6);
			outline-offset: 3px;
		}
		.cu__submit:disabled {
			opacity: 0.75;
			cursor: progress;
		}
		.cu__spinner {
			width: 1.1rem;
			height: 1.1rem;
			border: 2px solid rgba(255, 255, 255, 0.4);
			border-top-color: #fff;
			border-radius: 50%;
			animation: cu-spin 0.7s linear infinite;
		}
		.cu__fine {
			margin: 0.85rem 0 0;
			color: ${muted};
			font-size: 0.8rem;
			text-align: center;
		}

		/* ---------- Success ---------- */
		.cu__success {
			padding: 1.5rem 0.5rem;
			text-align: center;
			animation: cu-pop 0.45s ease both;
		}
		.cu__tick {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 4rem;
			height: 4rem;
			margin-bottom: 1rem;
			border-radius: 50%;
			background: rgba(31, 138, 91, 0.12);
			color: ${success};
		}
		.cu__tick svg {
			width: 2rem;
			height: 2rem;
		}
		.cu__success h3 {
			margin: 0 0 0.5rem;
			color: ${ink};
			font-size: 1.5rem;
		}
		.cu__success p {
			max-width: 28rem;
			margin: 0 auto 1rem;
			color: ${muted};
			line-height: 1.6;
		}
		.cu__ref {
			display: inline-block;
			margin-bottom: 1.25rem;
			padding: 0.4rem 0.85rem;
			border-radius: 999px;
			background: ${lavenderSoft};
			color: ${lavender};
			font-size: 0.82rem;
			font-weight: 700;
			letter-spacing: 0.04em;
		}

		/* ---------- FAQ ---------- */
		.cu__faq {
			margin-top: 3rem;
		}
		.cu__faq-title {
			margin: 0 0 1.25rem;
			color: ${ink};
			font-size: 1.5rem;
			letter-spacing: -0.01em;
		}
		.cu__faq-list {
			display: grid;
			gap: 0.75rem;
		}
		.cu__faq-item {
			background: #fff;
			border: 1px solid ${line};
			border-radius: 14px;
			overflow: hidden;
			transition:
				border-color 0.2s ease,
				box-shadow 0.2s ease;
		}
		.cu__faq-item.is-open {
			border-color: rgba(125, 106, 168, 0.5);
			box-shadow: 0 10px 28px rgba(7, 72, 82, 0.06);
		}
		.cu__faq-q {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 1rem;
			width: 100%;
			padding: 1rem 1.25rem;
			border: 0;
			background: transparent;
			color: ${ink};
			font: inherit;
			font-size: 1.02rem;
			font-weight: 700;
			text-align: left;
			cursor: pointer;
		}
		.cu__faq-q:hover {
			color: ${ocean};
		}
		.cu__faq-q:focus-visible {
			outline: 3px solid rgba(125, 106, 168, 0.55);
			outline-offset: -3px;
		}
		.cu__faq-q svg {
			flex: 0 0 auto;
			width: 1.4rem;
			height: 1.4rem;
			color: ${lavender};
			transition: transform 0.3s ease;
		}
		.cu__faq-item.is-open .cu__faq-q svg {
			transform: rotate(180deg);
		}
		.cu__faq-a {
			display: grid;
			grid-template-rows: 0fr;
			transition: grid-template-rows 0.3s ease;
		}
		.cu__faq-item.is-open .cu__faq-a {
			grid-template-rows: 1fr;
		}
		.cu__faq-a > div {
			overflow: hidden;
		}
		.cu__faq-a p {
			margin: 0;
			padding: 0 1.25rem 1.15rem;
			color: ${muted};
			line-height: 1.65;
		}

		@keyframes cu-spin {
			to {
				transform: rotate(360deg);
			}
		}
		@keyframes cu-pop {
			from {
				opacity: 0;
				transform: translateY(8px) scale(0.98);
			}
			to {
				opacity: 1;
				transform: none;
			}
		}

		@media (min-width: 768px) {
			.cu__title {
				font-size: 2.4rem;
			}
			.cu__panel {
				padding: 2.25rem 2rem;
			}
		}
		@media (max-width: 900px) {
			.cu__grid {
				grid-template-columns: 1fr;
			}
		}
		@media (max-width: 560px) {
			.cu__row {
				grid-template-columns: 1fr;
				gap: 0;
			}
		}
		@media (prefers-reduced-motion: reduce) {
			*,
			*::before,
			*::after {
				animation-duration: 0.01ms !important;
				transition-duration: 0.01ms !important;
			}
		}
	`;

	/* ------------------------------------------------------------------ *
	 * Small components
	 * ------------------------------------------------------------------ */

	const CopyPill = ({ text, label }) => {
		const [done, setDone] = useState(false);
		const timer = useRef(null);
		useEffect(() => () => clearTimeout(timer.current), []);

		const onClick = async () => {
			const ok = await copyText(text);
			if (!ok) return;
			setDone(true);
			clearTimeout(timer.current);
			timer.current = setTimeout(() => setDone(false), 2000);
		};

		return (
			<button
				type="button"
				className={`cu__pill${done ? ' is-done' : ''}`}
				onClick={onClick}
				aria-label={done ? `${label} copied` : `Copy ${label}`}
			>
				<Icon name={done ? 'check' : 'copy'} />
				<span aria-live="polite">{done ? 'Copied!' : 'Copy'}</span>
			</button>
		);
	};

	const InfoCard = ({ icon, label, children, actions }) => (
		<div className="cu__card">
			<span className="cu__icon">
				<Icon name={icon} />
			</span>
			<div className="cu__card-body">
				<p className="cu__label">{label}</p>
				{children}
				{actions ? <div className="cu__actions">{actions}</div> : null}
			</div>
		</div>
	);

	const FaqItem = ({ id, q, a, open, onToggle }) => (
		<div className={`cu__faq-item${open ? ' is-open' : ''}`}>
			<button
				type="button"
				className="cu__faq-q"
				id={`${id}-q`}
				aria-expanded={open}
				aria-controls={`${id}-a`}
				onClick={onToggle}
			>
				<span>{q}</span>
				<Icon name="chevron" />
			</button>
			<div
				className="cu__faq-a"
				id={`${id}-a`}
				role="region"
				aria-labelledby={`${id}-q`}
			>
				<div>
					<p>{a}</p>
				</div>
			</div>
		</div>
	);

	/* ------------------------------------------------------------------ *
	 * Main component
	 * ------------------------------------------------------------------ */
	return (props) => {
		const values = props.getValues() || {};
		const v = (key) => values[key] || defaults[key];

		// Pre-fill name/email for logged-in supporters (safe if unavailable)
		let user = null;
		try {
			user = typeof useRaisely === 'function' ? useRaisely().user : null;
		} catch (e) {
			user = null;
		}

		const [form, setForm] = useState({
			name: '',
			email: '',
			topic: 'general',
			message: '',
		});
		const [touched, setTouched] = useState({});
		const [status, setStatus] = useState('idle'); // idle | sending | sent
		const [ref, setRef] = useState('');
		const [openFaq, setOpenFaq] = useState(0);
		const [isOpenNow, setIsOpenNow] = useState(getOpenState());

		const fieldRefs = { name: useRef(null), email: useRef(null), message: useRef(null) };
		const sendTimer = useRef(null);

		useEffect(() => {
			const t = setInterval(() => setIsOpenNow(getOpenState()), 60000);
			return () => {
				clearInterval(t);
				clearTimeout(sendTimer.current);
			};
		}, []);

		useEffect(() => {
			if (!user) return;
			setForm((f) => ({
				...f,
				name:
					f.name ||
					[user.preferredName || user.firstName, user.lastName]
						.filter(Boolean)
						.join(' '),
				email: f.email || user.email || '',
			}));
		}, [user && user.uuid]);

		const errors = useMemo(() => validate(form), [form]);
		const topic = TOPICS.find((t) => t.id === form.topic) || TOPICS[0];

		const setField = (key) => (e) => {
			const val =
				key === 'message'
					? e.target.value.slice(0, MAX_MESSAGE)
					: e.target.value;
			setForm((f) => ({ ...f, [key]: val }));
		};
		const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
		const showError = (key) => touched[key] && errors[key];

		const onSubmit = (e) => {
			e.preventDefault();
			if (status === 'sending') return;

			const firstBad = ['name', 'email', 'message'].find((k) => errors[k]);
			if (firstBad) {
				setTouched({ name: true, email: true, message: true });
				const el = fieldRefs[firstBad].current;
				if (el) el.focus();
				return;
			}

			setStatus('sending');
			// DEMO: simulated send. Swap this timeout for a real API call
			// (e.g. a Raisely form/webhook or your CRM endpoint) when going live.
			sendTimer.current = setTimeout(() => {
				setRef('SFK-' + Math.floor(100000 + Math.random() * 900000));
				setStatus('sent');
			}, 1100);
		};

		const reset = () => {
			setForm((f) => ({ ...f, topic: 'general', message: '' }));
			setTouched({});
			setStatus('idle');
		};

		const email = v('email');
		const phone = v('phone');
		const addressLines = v('address')
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
		const telHref = 'tel:' + phone.replace(/[^\d+]/g, '');

		const socials = [
			{ key: 'facebook', label: 'Facebook', url: v('facebookUrl') },
			{ key: 'instagram', label: 'Instagram', url: v('instagramUrl') },
			{ key: 'linkedin', label: 'LinkedIn', url: v('linkedinUrl') },
		].filter((s) => s.url);

		const faqs = [1, 2, 3, 4]
			.map((n) => ({ q: v(`faq${n}Q`), a: v(`faq${n}A`) }))
			.filter((f) => f.q && f.a);

		const remaining = MAX_MESSAGE - form.message.length;

		return (
			<section className={`sfk-section sfk-contact ${styles}`}>
				<div className="cu__wrap">
					<p className="cu__eyebrow">{v('eyebrow')}</p>
					<h2 className="cu__title">{v('heading')}</h2>
					<p className="cu__intro">{v('intro')}</p>

					<div className="cu__grid">
						{/* ---------------- Left: contact details ---------------- */}
						<div className="cu__side">
							<InfoCard
								icon="mail"
								label="Email us"
								actions={
									<>
										<a
											className="cu__pill"
											href={`mailto:${email}`}
										>
											<Icon name="send" />
											Write email
										</a>
										<CopyPill text={email} label="email address" />
									</>
								}
							>
								<p className="cu__value">
									<a href={`mailto:${email}`}>{email}</a>
								</p>
							</InfoCard>

							<InfoCard
								icon="phone"
								label="Call us"
								actions={
									<>
										<a className="cu__pill" href={telHref}>
											<Icon name="phone" />
											Call now
										</a>
										<CopyPill text={phone} label="phone number" />
									</>
								}
							>
								{isOpenNow !== null && (
									<span
										className={`cu__status ${
											isOpenNow ? 'is-open' : 'is-closed'
										}`}
									>
										{isOpenNow ? 'We’re open now' : 'Currently closed'}
									</span>
								)}
								<p className="cu__value">
									<a href={telHref}>{phone}</a>
								</p>
								<p className="cu__sub">{v('hoursNote')}</p>
							</InfoCard>

							<InfoCard
								icon="pin"
								label="Visit us"
								actions={
									<>
										{v('mapUrl') && (
											<a
												className="cu__pill"
												href={v('mapUrl')}
												target="_blank"
												rel="noopener noreferrer"
											>
												<Icon name="pin" />
												Get directions
											</a>
										)}
										<CopyPill
											text={addressLines.join(', ')}
											label="address"
										/>
									</>
								}
							>
								<p className="cu__value">
									{addressLines.map((line, i) => (
										<React.Fragment key={i}>
											{line}
											{i < addressLines.length - 1 && <br />}
										</React.Fragment>
									))}
								</p>
							</InfoCard>

							{socials.length > 0 && (
								<div className="cu__social">
									<p className="cu__social-label">Follow along</p>
									{socials.map((s) => (
										<a
											key={s.key}
											href={s.url}
											target="_blank"
											rel="noopener noreferrer"
											aria-label={s.label}
											title={s.label}
										>
											<Icon name={s.key} />
										</a>
									))}
								</div>
							)}
						</div>

						{/* ---------------- Right: form ---------------- */}
						<div className="cu__panel">
							{status === 'sent' ? (
								<div className="cu__success" role="status">
									<span className="cu__tick">
										<Icon name="check" />
									</span>
									<h3>{v('successTitle')}</h3>
									<p>{v('successText')}</p>
									<span className="cu__ref">Reference {ref}</span>
									<div>
										<button
											type="button"
											className="cu__pill"
											onClick={reset}
										>
											Send another message
										</button>
									</div>
								</div>
							) : (
								<form onSubmit={onSubmit} noValidate>
									<h3 className="cu__panel-title">{v('formTitle')}</h3>
									<p className="cu__panel-intro">{v('formIntro')}</p>

									<fieldset className="cu__chips">
										<legend>What’s this about?</legend>
										{TOPICS.map((t) => (
											<label className="cu__chip" key={t.id}>
												<input
													type="radio"
													name="cu-topic"
													value={t.id}
													checked={form.topic === t.id}
													onChange={() =>
														setForm((f) => ({ ...f, topic: t.id }))
													}
												/>
												<span>{t.label}</span>
											</label>
										))}
									</fieldset>

									<div className="cu__row">
										<div className="cu__field">
											<label htmlFor="cu-name">Your name</label>
											<input
												ref={fieldRefs.name}
												id="cu-name"
												className="cu__input"
												type="text"
												autoComplete="name"
												placeholder="Jane Smith"
												value={form.name}
												onChange={setField('name')}
												onBlur={blur('name')}
												aria-invalid={!!showError('name')}
												aria-describedby={
													showError('name') ? 'cu-name-err' : undefined
												}
											/>
											{showError('name') && (
												<p className="cu__error" id="cu-name-err">
													{errors.name}
												</p>
											)}
										</div>
										<div className="cu__field">
											<label htmlFor="cu-email">Email</label>
											<input
												ref={fieldRefs.email}
												id="cu-email"
												className="cu__input"
												type="email"
												autoComplete="email"
												placeholder="jane@example.com"
												value={form.email}
												onChange={setField('email')}
												onBlur={blur('email')}
												aria-invalid={!!showError('email')}
												aria-describedby={
													showError('email') ? 'cu-email-err' : undefined
												}
											/>
											{showError('email') && (
												<p className="cu__error" id="cu-email-err">
													{errors.email}
												</p>
											)}
										</div>
									</div>

									<div className="cu__field">
										<label htmlFor="cu-message">Message</label>
										<textarea
											ref={fieldRefs.message}
											id="cu-message"
											className="cu__input"
											placeholder={topic.hint}
											value={form.message}
											onChange={setField('message')}
											onBlur={blur('message')}
											aria-invalid={!!showError('message')}
											aria-describedby={
												showError('message')
													? 'cu-message-err'
													: undefined
											}
										/>
										<div className="cu__meta">
											{showError('message') ? (
												<p className="cu__error" id="cu-message-err">
													{errors.message}
												</p>
											) : (
												<span />
											)}
											<p
												className={`cu__count${
													remaining <= 50 ? ' is-near' : ''
												}`}
											>
												{remaining} characters left
											</p>
										</div>
									</div>

									<button
										type="submit"
										className="cu__submit"
										disabled={status === 'sending'}
									>
										{status === 'sending' ? (
											<>
												<span className="cu__spinner" aria-hidden="true" />
												Sending…
											</>
										) : (
											<>
												Send message
												<Icon name="send" />
											</>
										)}
									</button>
									<p className="cu__fine">
										We’ll only use your details to reply to this message.
									</p>
								</form>
							)}
						</div>
					</div>

					{/* ---------------- FAQ ---------------- */}
					{faqs.length > 0 && (
						<div className="cu__faq">
							<h3 className="cu__faq-title">{v('faqHeading')}</h3>
							<div className="cu__faq-list">
								{faqs.map((f, i) => (
									<FaqItem
										key={i}
										id={`cu-faq-${i}`}
										q={f.q}
										a={f.a}
										open={openFaq === i}
										onToggle={() =>
											setOpenFaq(openFaq === i ? -1 : i)
										}
									/>
								))}
							</div>
						</div>
					)}
				</div>
			</section>
		);
	};
};
