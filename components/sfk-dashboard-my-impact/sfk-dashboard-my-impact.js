(RaiselyComponents, React) => {
	const { useState } = React;
	const { css } = RaiselyComponents;
	const { get } = RaiselyComponents.Common;

	const ink = '#1a2b32';
	const lavender = '#ebe4f5';
	const iconYellow = '#f5d84a';
	const iconRed = '#e23b3b';

	const styles = {
		card: css`
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			min-height: 240px;
			padding: 1.5rem 1.35rem 1.4rem;
			border-radius: 22px;
			color: ${ink};
			display: flex;
			flex-direction: column;
			background:
				radial-gradient(
					circle at top left,
					rgba(255, 255, 255, 0.55),
					transparent 42%
				),
				linear-gradient(
					165deg,
					#f2edf8 0%,
					${lavender} 55%,
					#dfd4ef 100%
				);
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
		tabs: css`
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 0.35rem;
			margin-bottom: 1.15rem;
		`,
		tab: css`
			appearance: none;
			border: 0;
			background: rgba(255, 255, 255, 0.45);
			color: ${ink};
			font: inherit;
			font-size: 0.85rem;
			font-weight: 700;
			letter-spacing: 0.04em;
			text-transform: uppercase;
			padding: 0.65rem 0.5rem;
			border-radius: 999px;
			cursor: pointer;
			opacity: 0.7;
		`,
		tabActive: css`
			background: rgba(255, 255, 255, 0.92);
			opacity: 1;
			box-shadow: 0 4px 14px rgba(26, 43, 50, 0.08);
		`,
		body: css`
			display: grid;
			grid-template-columns: minmax(88px, 34%) 1fr;
			gap: 0.85rem 1rem;
			align-items: center;
			flex: 1;
		`,
		avatar: css`
			display: flex;
			justify-content: center;
			align-items: center;
		`,
		photo: css`
			width: 108px;
			height: 108px;
			border-radius: 50%;
			border: 4px solid rgba(255, 255, 255, 0.95);
			box-shadow: 0 8px 20px rgba(125, 106, 168, 0.18);
			object-fit: cover;
			@media (max-width: 767px) {
				width: 92px;
				height: 92px;
			}
		`,
		icon: css`
			width: 108px;
			height: 108px;
			border-radius: 50%;
			border: 4px solid rgba(255, 255, 255, 0.95);
			box-shadow: 0 8px 20px rgba(125, 106, 168, 0.18);
			display: flex;
			align-items: center;
			justify-content: center;
			background: ${iconYellow};
			color: ${iconRed};
			@media (max-width: 767px) {
				width: 92px;
				height: 92px;
			}
			svg {
				width: 58%;
				height: 58%;
			}
		`,
		copy: css`
			text-align: center;
		`,
		line: css`
			margin: 0;
			font-size: 0.95rem;
			line-height: 1.35;
			font-weight: 600;
			color: ${ink};
		`,
		nights: css`
			margin: 0.35rem 0;
			font-size: 2rem;
			font-weight: 800;
			letter-spacing: -0.03em;
			line-height: 1.1;
			color: ${ink};
			@media (max-width: 767px) {
				font-size: 1.7rem;
			}
		`,
	};

	const toDollars = (cents) => Math.round((Number(cents) || 0) / 100);

	/** ?sfk_preview=true&raised=380 */
	const getPreview = () => {
		if (typeof window === 'undefined') return {};
		const params = new URLSearchParams(window.location.search);
		const flag = (params.get('sfk_preview') || '').toLowerCase();
		if (flag !== 'true' && flag !== '1' && flag !== 'yes') return {};
		const num = (key) => {
			const v = params.get(key);
			return v != null && v !== '' ? Number(v) : null;
		};
		return {
			raised: num('raised') ?? num('d_amount'),
			teamRaised: num('teamRaised'),
		};
	};

	const PersonIcon = () => (
		<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
			<circle cx="32" cy="22" r="12" fill="currentColor" />
			<path
				d="M10 56c2.5-14 12-20 22-20s19.5 6 22 20"
				fill="currentColor"
			/>
		</svg>
	);

	return (props) => {
		const values = props.getValues() || {};
		const [tab, setTab] = useState('individual');
		const preview = getPreview();

		const global = props.global || {};
		const profile =
			get(global, 'current.profile') ||
			get(global, 'user.profile') ||
			{};
		const team = get(profile, 'parent') || null;
		const hasTeam = Boolean(team || get(profile, 'parentUuid'));
		const isTeam = tab === 'team' && hasTeam;
		const active = isTeam ? team : profile;

		const liveRaised = toDollars(get(active, 'total'));
		const raised = isTeam
			? preview.teamRaised ?? liveRaised
			: preview.raised ?? liveRaised;

		const nightCost = Number(values.nightCost) || 190;
		const nights = nightCost > 0 ? Math.round(raised / nightCost) : 0;
		const nightsLabel = nights === 1 ? 'Night' : 'Nights';
		const photoUrl =
			get(active, 'photoUrl') ||
			get(active, 'photo') ||
			values.fallbackPhotoUrl ||
			'';
		const intro = isTeam
			? values.teamIntroLine || 'So far your team has sponsored'
			: values.introLine || "So far you've sponsored";

		return (
			<section className={styles.card}>
				{hasTeam ? (
					<div className={styles.tabs} role="tablist">
						<button
							type="button"
							role="tab"
							aria-selected={tab === 'individual'}
							className={`${styles.tab}${
								tab === 'individual' ? ` ${styles.tabActive}` : ''
							}`}
							onClick={() => setTab('individual')}
						>
							{values.individualTabLabel || 'Myself'}
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={tab === 'team'}
							className={`${styles.tab}${
								tab === 'team' ? ` ${styles.tabActive}` : ''
							}`}
							onClick={() => setTab('team')}
						>
							{values.teamTabLabel || 'My Team'}
						</button>
					</div>
				) : (
					<h2 className={styles.title}>
						{values.heading || 'My Impact'}
					</h2>
				)}

				<div className={styles.body}>
					<div className={styles.avatar} aria-hidden="true">
						{photoUrl ? (
							<img
								className={styles.photo}
								src={photoUrl}
								alt=""
							/>
						) : (
							<div className={styles.icon}>
								<PersonIcon />
							</div>
						)}
					</div>
					<div className={styles.copy}>
						<p className={styles.line}>{intro}</p>
						<p className={styles.nights}>
							{nights} {nightsLabel}
						</p>
						<p className={styles.line}>
							{values.outroLine || 'for families with sick kids.'}
						</p>
					</div>
				</div>
			</section>
		);
	};
};
