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
	const muted = '#4d6168';
	const foam = '#f4fbfc';
	const lavender = '#7d6aa8';
	const share = '#f0c93a';
	const line = 'rgba(10, 95, 107, 0.14)';
	const oceanDeep = '#074852';

	const styles = {
		card: css`
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			padding: 1.5rem 1.35rem 1.5rem;
			border-radius: 22px;
			color: ${ink};
			display: flex;
			flex-direction: column;
			background: linear-gradient(180deg, #fff 0%, ${foam} 100%);
			border: 1px solid ${line};
		`,
		title: css`
			margin: 0 0 0.65rem;
			text-align: center;
			font-size: 1.45rem;
			line-height: 1.2;
			font-weight: 800;
			letter-spacing: -0.02em;
			color: ${oceanDeep};
		`,
		status: css`
			margin: 0 0 1.35rem;
			text-align: center;
			color: ${ink};
			line-height: 1.55;
			font-size: 0.98rem;
		`,
		rewards: css`
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 0.75rem;
			margin-bottom: 1.35rem;
		`,
		reward: css`
			text-align: center;
		`,
		rewardImg: css`
			width: 100%;
			max-width: 110px;
			aspect-ratio: 1;
			object-fit: cover;
			border-radius: 16px;
			margin: 0 auto 0.55rem;
			display: block;
			background: #fff;
			border: 1px solid ${line};
			box-shadow: 0 8px 18px rgba(7, 72, 82, 0.08);
		`,
		rewardLabel: css`
			margin: 0;
			font-size: 0.88rem;
			font-weight: 700;
			color: ${muted};
		`,
		actions: css`
			margin-top: auto;
			text-align: center;
		`,
		btn: css`
			appearance: none;
			border: 0;
			font: inherit;
			font-weight: 700;
			cursor: pointer;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			padding: 0.75rem 1.5rem;
			border-radius: 999px;
			min-width: 11rem;
			transition: transform 0.2s ease, filter 0.2s ease;
			&:hover:not(:disabled) {
				transform: translateY(-1px);
				filter: brightness(0.98);
			}
			&:disabled {
				opacity: 0.7;
				cursor: wait;
			}
		`,
		btnPledge: css`
			background: ${lavender};
			color: #fff;
			box-shadow: 0 8px 18px rgba(125, 106, 168, 0.28);
		`,
		btnShare: css`
			background: ${share};
			color: ${ink};
			box-shadow: 0 8px 18px rgba(240, 201, 58, 0.35);
		`,
		error: css`
			margin: 0.75rem 0 0;
			text-align: center;
			font-size: 0.85rem;
			color: #b42318;
		`,
		ok: css`
			margin: 0.75rem 0 0;
			text-align: center;
			font-size: 0.85rem;
			color: ${oceanDeep};
			font-weight: 600;
		`,
	};

	const REWARDS = [
		{
			id: 'cap',
			label: 'Swim Cap',
			img: 'https://placehold.co/160x160/0a5f6b/ffffff?text=Cap',
		},
		{
			id: 'bottle',
			label: 'Water Bottle',
			img: 'https://placehold.co/160x160/7d6aa8/ffffff?text=Bottle',
		},
		{
			id: 'hoodie',
			label: 'Hoodie',
			img: 'https://placehold.co/160x160/e8a838/1a2b32?text=Hoodie',
		},
	];

	const toDollars = (cents) => Math.round((Number(cents) || 0) / 100);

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
		};
	};

	return (props) => {
		const values = props.getValues() || {};
		const [busy, setBusy] = useState(false);
		const [error, setError] = useState('');
		const [localGoalDollars, setLocalGoalDollars] = useState(null);
		const [justPledged, setJustPledged] = useState(false);

		const global = props.global || {};
		const profile =
			get(global, 'current.profile') ||
			get(global, 'user.profile') ||
			{};
		const preview = getPreview();

		const pledgeDollars = Number(values.pledgeTarget) || 1330;
		const liveRaised = toDollars(get(profile, 'total'));
		const liveGoal = toDollars(get(profile, 'goal'));
		const raised =
			preview.raised != null && Number.isFinite(preview.raised)
				? preview.raised
				: liveRaised;
		const goal =
			localGoalDollars != null
				? localGoalDollars
				: preview.goal != null && Number.isFinite(preview.goal)
				? preview.goal
				: liveGoal;

		const hasPledged = goal >= pledgeDollars;
		const hasHitPledge = raised >= pledgeDollars;

		let statusText =
			values.promptText ||
			`Make your pledge to raise $${pledgeDollars.toLocaleString(
				'en-AU'
			)} for sick kids and earn your Swim rewards!`;
		if (hasHitPledge && hasPledged) {
			statusText =
				values.completeText ||
				`Thanks for raising $${pledgeDollars.toLocaleString(
					'en-AU'
				)} for sick kids and earning your Swim rewards!`;
		} else if (hasPledged) {
			statusText =
				values.pledgedText ||
				`Thanks for making your pledge to raise $${pledgeDollars.toLocaleString(
					'en-AU'
				)} for sick kids and earn your Swim rewards.`;
		}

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

		const makePledge = async () => {
			setError('');
			setBusy(true);
			try {
				const uuid = get(profile, 'uuid');
				if (!uuid) {
					throw new Error('No profile uuid');
				}
				const goalCents = Math.round(pledgeDollars * 100);
				await api.one('profiles', uuid).patch({
					data: { goal: goalCents },
				});
				setLocalGoalDollars(pledgeDollars);
				setJustPledged(true);
			} catch (err) {
				console.error(err);
				// Preview / offline fallback so UI can still be tested
				if (preview.raised != null || preview.goal != null) {
					setLocalGoalDollars(pledgeDollars);
					setJustPledged(true);
				} else {
					setError(
						'Unable to update your goal right now. Please try again.'
					);
				}
			} finally {
				setBusy(false);
			}
		};

		return (
			<section className={styles.card}>
				<h2 className={styles.title}>
					{values.heading || 'My Swim Hero Pledge'}
				</h2>
				<p className={styles.status}>{statusText}</p>

				<div className={styles.rewards}>
					{REWARDS.map((r) => (
						<div key={r.id} className={styles.reward}>
							<img
								className={styles.rewardImg}
								src={r.img}
								alt=""
							/>
							<p className={styles.rewardLabel}>{r.label}</p>
						</div>
					))}
				</div>

				<div className={styles.actions}>
					{!hasPledged ? (
						<button
							type="button"
							className={`${styles.btn} ${styles.btnPledge}`}
							onClick={makePledge}
							disabled={busy}
						>
							{busy
								? 'Updating…'
								: values.pledgeLabel || 'Make the Pledge'}
						</button>
					) : (
						<button
							type="button"
							className={`${styles.btn} ${styles.btnShare}`}
							onClick={share}
						>
							{values.shareLabel || 'Share on Facebook'}
						</button>
					)}
					{justPledged ? (
						<p className={styles.ok}>
							Pledge saved — your goal is now $
							{pledgeDollars.toLocaleString('en-AU')}.
						</p>
					) : null}
					{error ? <p className={styles.error}>{error}</p> : null}
				</div>
			</section>
		);
	};
};
