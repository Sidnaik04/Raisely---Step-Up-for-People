(RaiselyComponents, React) => {
	const { css } = RaiselyComponents;
	const { get } = RaiselyComponents.Common;

	const ink = '#1a2b32';
	const muted = '#4d6168';
	const foam = '#f4fbfc';
	const aqua = '#e6f4f6';
	const oceanDeep = '#074852';
	const line = 'rgba(10, 95, 107, 0.14)';

	const styles = {
		card: css`
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			padding: 1.5rem 1.35rem 1.4rem;
			border-radius: 22px;
			color: ${ink};
			display: flex;
			flex-direction: column;
			background: #fff;
			border: 1px solid ${line};
		`,
		title: css`
			margin: 0 0 1.25rem;
			text-align: center;
			font-size: 1.45rem;
			line-height: 1.2;
			font-weight: 800;
			letter-spacing: -0.02em;
			color: ${ink};
		`,
		status: css`
			margin: 0 0 1.25rem;
			text-align: center;
			color: ${ink};
			line-height: 1.5;
			font-size: 0.98rem;
		`,
		list: css`
			list-style: none;
			margin: 0;
			padding: 0;
			display: flex;
			flex-direction: column;
			gap: 0.85rem;
		`,
		item: css`
			display: grid;
			grid-template-columns: 72px 1fr;
			gap: 0.9rem;
			align-items: center;
			padding: 0.75rem 0.85rem;
			border-radius: 16px;
			background: ${foam};
			border: 1px solid transparent;
			opacity: 0.55;
			filter: grayscale(0.35);
			transition: opacity 0.2s ease, filter 0.2s ease, border-color 0.2s ease;
			@media (max-width: 767px) {
				grid-template-columns: 60px 1fr;
			}
		`,
		itemActive: css`
			opacity: 1;
			filter: none;
			border-color: rgba(10, 95, 107, 0.22);
			background: linear-gradient(180deg, #fff 0%, ${aqua} 100%);
		`,
		badge: css`
			width: 72px;
			height: 72px;
			border-radius: 50%;
			object-fit: cover;
			display: block;
			@media (max-width: 767px) {
				width: 60px;
				height: 60px;
			}
		`,
		name: css`
			margin: 0 0 0.25rem;
			font-size: 1.05rem;
			font-weight: 800;
			color: ${oceanDeep};
		`,
		line: css`
			margin: 0;
			font-size: 0.9rem;
			line-height: 1.4;
			color: ${muted};
			& + & {
				margin-top: 0.2rem;
			}
		`,
		note: css`
			margin: 1.15rem 0 0;
			text-align: center;
			font-size: 0.78rem;
			line-height: 1.45;
			color: ${muted};
		`,
	};

	const toDollars = (cents) => Math.round((Number(cents) || 0) / 100);
	const money = (n) => `$${(Number(n) || 0).toLocaleString('en-AU')}`;

	const LEVELS = [
		{
			id: 'first-gift',
			threshold: 25,
			title: 'First Gift',
			lines: [
				'Receive your first donation of $25+',
				'Unlock your starter supporter badge',
			],
			img: 'https://placehold.co/96x96/0a5f6b/ffffff?text=1st',
		},
		{
			id: 'raise-250',
			threshold: 250,
			title: 'Raised $250',
			lines: [
				'You’ve funded 1 weekend of family support',
				'Earn a Swim for Kids water bottle',
			],
			img: 'https://placehold.co/96x96/7d6aa8/ffffff?text=%24250',
		},
		{
			id: 'raise-750',
			threshold: 750,
			title: 'Raised $750',
			lines: [
				'You’ve funded 3 weekends of family support',
				'Earn a limited-edition swim towel',
			],
			img: 'https://placehold.co/96x96/0a5f6b/ffffff?text=%24750',
		},
		{
			id: 'raise-1500',
			threshold: 1500,
			title: 'Raised $1,500',
			lines: [
				'You’ve funded a full week of family support',
				'Earn a Swim for Kids hoodie',
			],
			img: 'https://placehold.co/96x96/7d6aa8/ffffff?text=%241500',
		},
	];

	const getPreviewRaised = () => {
		if (typeof window === 'undefined') return null;
		const params = new URLSearchParams(window.location.search);
		const flag = (params.get('sfk_preview') || '').toLowerCase();
		if (flag !== 'true' && flag !== '1' && flag !== 'yes') return null;
		const v = params.get('raised') || params.get('d_amount');
		return v != null && v !== '' ? Number(v) : null;
	};

	const nextGapMessage = (raised, firstName) => {
		const next = LEVELS.find((l) => raised < l.threshold);
		if (!next) {
			return (
				<>
					Congrats! You’ve <strong>unlocked every impact level</strong>{' '}
					— thank you for going the distance!
				</>
			);
		}
		const gap = next.threshold - raised;
		const name = firstName || 'Champion';
		return (
			<>
				{name}, you’re only <strong>{money(gap)}</strong> away from
				unlocking your next reward!
			</>
		);
	};

	return (props) => {
		const values = props.getValues() || {};
		const global = props.global || {};
		const profile =
			get(global, 'current.profile') ||
			get(global, 'user.profile') ||
			{};
		const user = get(global, 'user') || {};

		const liveRaised = toDollars(get(profile, 'total'));
		const previewRaised = getPreviewRaised();
		const raised =
			previewRaised != null && Number.isFinite(previewRaised)
				? previewRaised
				: liveRaised;

		const firstName =
			get(user, 'firstName') ||
			get(profile, 'user.firstName') ||
			(get(profile, 'name') || '').split(' ')[0] ||
			'';

		return (
			<section className={styles.card}>
				<h2 className={styles.title}>
					{values.heading || 'Impact Levels'}
				</h2>
				<p className={styles.status}>
					{nextGapMessage(raised, firstName)}
				</p>

				<ul className={styles.list}>
					{LEVELS.map((level) => {
						const active = raised >= level.threshold;
						return (
							<li
								key={level.id}
								className={`${styles.item}${
									active ? ` ${styles.itemActive}` : ''
								}`}
							>
								<img
									className={styles.badge}
									src={level.img}
									alt=""
								/>
								<div>
									<h3 className={styles.name}>{level.title}</h3>
									{level.lines.map((line) => (
										<p key={line} className={styles.line}>
											{line}
										</p>
									))}
								</div>
							</li>
						);
					})}
				</ul>

				<p className={styles.note}>
					{values.footerNote ||
						'*Participants receive rewards for their current level and all previous levels. Rewards are sent after the campaign closes.'}
				</p>
			</section>
		);
	};
};
