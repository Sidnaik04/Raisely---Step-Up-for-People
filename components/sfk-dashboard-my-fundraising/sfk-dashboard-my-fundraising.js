(RaiselyComponents, React) => {
	const { useState } = React;
	const { css, api } = RaiselyComponents;
	const { get } = RaiselyComponents.Common;

	/** Record share like Funraisin /login/recordstep/shared-page */
	const markSharedPage = async (profile) => {
		const uuid = get(profile, 'uuid');
		try {
			if (uuid) {
				await api.one('profiles', uuid).patch({
					data: { private: { sharedPage: true } },
				});
			}
		} catch (err) {
			console.error('sfk: failed to save sharedPage', err);
		}
		try {
			localStorage.setItem('sfk_sharedPage', '1');
			window.dispatchEvent(new CustomEvent('sfk:shared-page'));
		} catch (e) {
			/* ignore */
		}
	};

	const ink = '#1a2b32';
	const cyan = '#d9f0f4';
	const progress = '#e23b3b';
	const share = '#f0c93a';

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
					circle at top right,
					rgba(255, 255, 255, 0.55),
					transparent 42%
				),
				linear-gradient(165deg, #e4f5f8 0%, ${cyan} 55%, #c5e8ee 100%);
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
			transition: background 0.2s ease, opacity 0.2s ease;
		`,
		tabActive: css`
			background: rgba(255, 255, 255, 0.92);
			opacity: 1;
			box-shadow: 0 4px 14px rgba(26, 43, 50, 0.08);
		`,
		stats: css`
			display: flex;
			justify-content: space-between;
			align-items: flex-end;
			gap: 1rem;
			margin-bottom: 1rem;
		`,
		stat: css`
			display: flex;
			flex-direction: column;
			gap: 0.2rem;
		`,
		statRight: css`
			text-align: right;
			align-items: flex-end;
		`,
		label: css`
			font-size: 0.95rem;
			font-weight: 600;
			color: ${ink};
		`,
		value: css`
			font-size: 1.85rem;
			font-weight: 800;
			letter-spacing: -0.03em;
			line-height: 1.1;
			color: ${ink};
			@media (max-width: 767px) {
				font-size: 1.55rem;
			}
		`,
		track: css`
			width: 100%;
			height: 0.85rem;
			border-radius: 999px;
			background: rgba(255, 255, 255, 0.92);
			overflow: hidden;
			box-shadow: inset 0 1px 2px rgba(26, 43, 50, 0.06);
		`,
		fill: css`
			height: 100%;
			min-width: 0;
			border-radius: inherit;
			background: ${progress};
			transition: width 0.35s ease;
		`,
		actions: css`
			margin-top: auto;
			padding-top: 1.25rem;
			text-align: center;
		`,
		shareBtn: css`
			appearance: none;
			border: 0;
			font: inherit;
			font-weight: 700;
			cursor: pointer;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			padding: 0.7rem 1.5rem;
			border-radius: 999px;
			min-width: 10.5rem;
			background: ${share};
			color: ${ink};
			box-shadow: 0 8px 18px rgba(240, 201, 58, 0.35);
			transition: transform 0.2s ease, filter 0.2s ease;
			&:hover {
				transform: translateY(-1px);
				filter: brightness(0.98);
			}
		`,
	};

	const toDollars = (cents) => Math.round((Number(cents) || 0) / 100);
	const money = (dollars) =>
		`$${(Number(dollars) || 0).toLocaleString('en-AU')}`;

	/**
	 * Preview: ?sfk_preview=true&raised=200&goal=300
	 * Do NOT use Raisely ?preview= — that drops login session.
	 */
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
			goal: num('goal'),
			teamRaised: num('teamRaised'),
			teamGoal: num('teamGoal'),
		};
	};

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
		const liveGoal = toDollars(get(active, 'goal'));
		const raised = isTeam
			? preview.teamRaised ?? liveRaised
			: preview.raised ?? liveRaised;
		const goal = isTeam
			? preview.teamGoal ?? liveGoal
			: preview.goal ?? liveGoal;
		const percent =
			goal > 0 ? Math.min(100, Math.ceil((raised * 100) / goal)) : 0;

		const shareUrl = get(profile, 'path')
			? `${window.location.origin}/${profile.path}`
			: window.location.href;

		const share = () => {
			window.open(
				'https://www.facebook.com/sharer/sharer.php?u=' +
					encodeURIComponent(shareUrl),
				'win',
				'width=800,height=400,scrollbars=1'
			);
			markSharedPage(profile);
		};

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
						{values.heading || 'My Fundraising'}
					</h2>
				)}

				<div className={styles.stats}>
					<div className={styles.stat}>
						<span className={styles.label}>
							{values.raisedLabel || 'Raised'}
						</span>
						<span className={styles.value}>{money(raised)}</span>
					</div>
					<div className={`${styles.stat} ${styles.statRight}`}>
						<span className={styles.label}>
							{isTeam
								? values.teamGoalLabel || 'Team Goal'
								: values.goalLabel || 'My Goal'}
						</span>
						<span className={styles.value}>{money(goal)}</span>
					</div>
				</div>

				<div
					className={styles.track}
					role="progressbar"
					aria-valuenow={percent}
					aria-valuemin={0}
					aria-valuemax={100}
				>
					<div
						className={styles.fill}
						style={{ width: `${percent}%` }}
					/>
				</div>

				<div className={styles.actions}>
					<button
						type="button"
						className={styles.shareBtn}
						onClick={share}
					>
						{values.shareLabel || 'Share my page'}
					</button>
				</div>
			</section>
		);
	};
};
