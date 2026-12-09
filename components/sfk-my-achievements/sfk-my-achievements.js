(RaiselyComponents, React) => {
	const { useState, useEffect, useMemo } = React;
	const { css, Common } = RaiselyComponents;
	const { get } = Common;

	/**
	 * Badge catalogue — unlock rules mirror Funraisin dashboard logic
	 * (raised amount + simple actions). Images are placeholders for now.
	 *
	 * Conditions use a context object built below:
	 *   raisedDollars, goalDollars, hasPhoto, hasShared, distanceKm
	 */
	const BADGE_DEFS = [
		{
			id: 'first-donation',
			title: 'First donation',
			hint: 'Receive your first donation',
			onImg: 'https://placehold.co/160x160/0a5f6b/ffffff?text=1st',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=1st',
			isUnlocked: (ctx) => ctx.raisedDollars > 0,
		},
		{
			id: 'raise-190',
			title: 'Raise $190',
			hint: 'Fund one night for a family',
			onImg: 'https://placehold.co/160x160/7d6aa8/ffffff?text=%24190',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=%24190',
			isUnlocked: (ctx) => ctx.raisedDollars >= 190,
		},
		{
			id: 'share-page',
			title: 'Share your page',
			hint: 'Share your fundraising page',
			onImg: 'https://placehold.co/160x160/0a5f6b/ffffff?text=Share',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=Share',
			isUnlocked: (ctx) => ctx.hasShared,
		},
		{
			id: 'profile-photo',
			title: 'Add a photo',
			hint: 'Upload your profile picture',
			onImg: 'https://placehold.co/160x160/7d6aa8/ffffff?text=Photo',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=Photo',
			isUnlocked: (ctx) => ctx.hasPhoto,
		},
		{
			id: 'first-swim',
			title: 'Log a swim',
			hint: 'Log your first distance',
			onImg: 'https://placehold.co/160x160/0a5f6b/ffffff?text=Swim',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=Swim',
			isUnlocked: (ctx) => ctx.distanceKm > 0,
		},
		{
			id: 'hit-goal',
			title: 'Hit your goal',
			hint: 'Reach your fundraising target',
			onImg: 'https://placehold.co/160x160/7d6aa8/ffffff?text=Goal',
			offImg: 'https://placehold.co/160x160/c5d0d4/6b7c82?text=Goal',
			isUnlocked: (ctx) =>
				ctx.goalDollars > 0 && ctx.raisedDollars >= ctx.goalDollars,
		},
	];

	const centsToDollars = (cents) => {
		const n = Number(cents);
		if (!Number.isFinite(n)) return 0;
		return n / 100;
	};

	/**
	 * Test overrides — ONLY when ?sfk_preview=true (or 1/yes).
	 * Do NOT use Raisely's reserved ?preview= — that drops the login session.
	 *
	 * Then optionally:
	 *   ?raised=250  |  ?d_amount=250
	 *   ?shared=1  ?photo=1  ?distance=3  ?goal=300
	 *   ?badges=all
	 */
	const getTestOverrides = () => {
		if (typeof window === 'undefined') return {};
		const params = new URLSearchParams(window.location.search);
		const previewRaw = (
			params.get('sfk_preview') ||
			params.get('sfkPreview') ||
			''
		).toLowerCase();
		const previewOn =
			previewRaw === 'true' ||
			previewRaw === '1' ||
			previewRaw === 'yes';

		if (!previewOn) return {};

		const raisedRaw = params.get('raised') || params.get('d_amount');
		const goalRaw = params.get('goal');
		const distanceRaw = params.get('distance');
		const truthy = (key) => {
			const v = params.get(key);
			return v === '1' || v === 'true' || v === 'yes';
		};

		return {
			active: true,
			raisedDollars:
				raisedRaw != null && raisedRaw !== ''
					? Number(raisedRaw)
					: null,
			goalDollars:
				goalRaw != null && goalRaw !== '' ? Number(goalRaw) : null,
			distanceKm:
				distanceRaw != null && distanceRaw !== ''
					? Number(distanceRaw)
					: null,
			hasShared: truthy('shared') ? true : null,
			hasPhoto: truthy('photo') ? true : null,
			forceAll: params.get('badges') === 'all',
		};
	};

	const getVisibleCount = () => {
		if (typeof window === 'undefined') return 3;
		if (window.innerWidth < 600) return 2;
		if (window.innerWidth < 900) return 3;
		return 4;
	};

	return (props) => {
		const values = props.getValues() || {};
		const [index, setIndex] = useState(0);
		const [visible, setVisible] = useState(getVisibleCount);
		const [overrides, setOverrides] = useState(getTestOverrides);
		const [sharedLocal, setSharedLocal] = useState(() => {
			try {
				return localStorage.getItem('sfk_sharedPage') === '1';
			} catch (e) {
				return false;
			}
		});

		// Raisely globals — profile of the logged-in fundraiser on dashboard
		const global = props.global || {};
		const profile =
			get(global, 'current.profile') ||
			get(global, 'user.profile') ||
			get(global, 'profile') ||
			{};

		useEffect(() => {
			const refresh = () => setOverrides(getTestOverrides());
			refresh();
			window.addEventListener('popstate', refresh);
			return () => window.removeEventListener('popstate', refresh);
		}, []);

		// Unlock share badge immediately when Share is clicked elsewhere on dashboard
		useEffect(() => {
			const onShared = () => setSharedLocal(true);
			window.addEventListener('sfk:shared-page', onShared);
			return () =>
				window.removeEventListener('sfk:shared-page', onShared);
		}, []);

		useEffect(() => {
			const onResize = () => {
				const next = getVisibleCount();
				setVisible(next);
				setIndex((prev) =>
					Math.min(prev, Math.max(0, BADGE_DEFS.length - next))
				);
			};
			window.addEventListener('resize', onResize);
			onResize();
			return () => window.removeEventListener('resize', onResize);
		}, []);

		const ctx = useMemo(() => {
			// Raisely totals are usually in cents
			const liveRaised = centsToDollars(
				get(profile, 'total') ??
					get(profile, 'campaignDisplayTotal') ??
					get(profile, 'amount') ??
					0
			);
			const liveGoal = centsToDollars(get(profile, 'goal') ?? 0);
			const livePhoto = Boolean(
				get(profile, 'photoUrl') || get(profile, 'photo')
			);
			// Set by Share buttons → private.sharedPage (+ local event/storage for instant UI)
			const liveShared = Boolean(
				get(profile, 'public.sharedPage') ||
					get(profile, 'private.sharedPage') ||
					sharedLocal
			);
			// Distance: exerciseTotal is often metres in Raisely
			const exerciseTotal = Number(get(profile, 'exerciseTotal') || 0);
			const liveDistanceKm = exerciseTotal > 0 ? exerciseTotal / 1000 : 0;

			const pick = (override, live) =>
				override != null && Number.isFinite(override) ? override : live;
			const pickBool = (override, live) =>
				override != null ? override : live;

			if (overrides.forceAll) {
				return {
					raisedDollars: 99999,
					goalDollars: 1,
					hasPhoto: true,
					hasShared: true,
					distanceKm: 99,
				};
			}

			return {
				raisedDollars: pick(overrides.raisedDollars, liveRaised),
				goalDollars: pick(overrides.goalDollars, liveGoal),
				hasPhoto: pickBool(overrides.hasPhoto, livePhoto),
				hasShared: pickBool(overrides.hasShared, liveShared),
				distanceKm: pick(overrides.distanceKm, liveDistanceKm),
			};
		}, [profile, overrides, sharedLocal]);

		const badges = useMemo(
			() =>
				BADGE_DEFS.map((badge) => ({
					...badge,
					unlocked: badge.isUnlocked(ctx),
				})),
			[ctx]
		);

		const maxIndex = Math.max(0, badges.length - visible);
		const canPrev = index > 0;
		const canNext = index < maxIndex;
		const unlockedCount = badges.filter((b) => b.unlocked).length;
		const pageCount = maxIndex + 1;

		const goPrev = () => setIndex((i) => Math.max(0, i - 1));
		const goNext = () => setIndex((i) => Math.min(maxIndex, i + 1));

		const sectionClass = css`
			padding: 0;
		`;
		const headerClass = css`
			text-align: center;
			margin-bottom: 1.5rem;
		`;
		const eyebrowClass = css`
			margin: 0 0 0.4rem;
			color: #7d6aa8;
			font-size: 0.75rem;
			font-weight: 700;
			letter-spacing: 0.1em;
			text-transform: uppercase;
		`;
		const titleClass = css`
			margin: 0 0 0.45rem;
			color: #1a2b32;
			font-size: 1.75rem;
			letter-spacing: -0.02em;
			line-height: 1.2;
		`;
		const introClass = css`
			margin: 0 auto;
			max-width: 28rem;
			color: #4d6168;
			font-size: 0.98rem;
			line-height: 1.55;
		`;
		const sliderClass = css`
			position: relative;
			padding: 0 2.75rem;
		`;
		const btnClass = css`
			position: absolute;
			top: 34%;
			z-index: 5;
			width: 2.4rem;
			height: 2.4rem;
			border-radius: 999px;
			border: 1px solid rgba(10, 95, 107, 0.2);
			background: #ffffff;
			color: #074852;
			font-size: 1.35rem;
			line-height: 1;
			cursor: pointer;
			box-shadow: 0 6px 16px rgba(7, 72, 82, 0.12);
		`;
		const cardClass = css`
			text-align: center;
			padding: 0.25rem;
			box-sizing: border-box;
		`;
		const ringClass = css`
			position: relative;
			width: 7.25rem;
			height: 7.25rem;
			margin: 0 auto 0.75rem;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			background: #f4fbfc;
			border: 2px solid rgba(10, 95, 107, 0.12);
		`;
		const ringOnClass = css`
			border-color: rgba(10, 95, 107, 0.45);
			box-shadow: 0 10px 24px rgba(10, 95, 107, 0.16);
			background: linear-gradient(160deg, #e6f4f6, #f3eef8);
		`;
		const imgClass = css`
			width: 5.5rem;
			height: 5.5rem;
			border-radius: 50%;
			object-fit: cover;
			display: block;
		`;
		const statusClass = css`
			position: absolute;
			right: 0.1rem;
			bottom: 0.1rem;
			min-width: 1.55rem;
			height: 1.55rem;
			padding: 0 0.35rem;
			border-radius: 999px;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			font-size: 0.65rem;
			font-weight: 700;
			color: #fff;
		`;
		const badgeTitleClass = css`
			margin: 0 0 0.2rem;
			color: #1a2b32;
			font-size: 0.92rem;
			font-weight: 700;
			line-height: 1.25;
		`;
		const badgeHintClass = css`
			margin: 0;
			color: #4d6168;
			font-size: 0.78rem;
			line-height: 1.35;
		`;
		const dotsClass = css`
			display: flex;
			justify-content: center;
			gap: 0.4rem;
			margin-top: 0.85rem;
		`;

		return (
			<section className={sectionClass}>
				<div className={headerClass}>
					<h2 className={titleClass}>
						{values.heading || 'My Achievements'}
					</h2>
					<p className={introClass}>
						{values.intro ||
							`You've unlocked ${unlockedCount} of ${badges.length} badges. Keep swimming and fundraising to earn the rest.`}
					</p>
				</div>

				<div className={sliderClass}>
					<button
						type="button"
						className={btnClass}
						style={{
							left: 0,
							opacity: canPrev ? 1 : 0.35,
							cursor: canPrev ? 'pointer' : 'not-allowed',
						}}
						aria-label="Previous badges"
						disabled={!canPrev}
						onClick={goPrev}
					>
						‹
					</button>

					<div style={{ overflow: 'hidden', width: '100%' }}>
						<div
							style={{
								display: 'flex',
								width: `${(badges.length / visible) * 100}%`,
								transform: `translateX(-${
									(index / badges.length) * 100
								}%)`,
								transition: 'transform 0.35s ease',
							}}
						>
							{badges.map((badge) => (
								<div
									key={badge.id}
									className={cardClass}
									style={{
										flex: `0 0 ${100 / badges.length}%`,
										maxWidth: `${100 / badges.length}%`,
										opacity: badge.unlocked ? 1 : 0.72,
									}}
								>
									<div
										className={`${ringClass}${
											badge.unlocked
												? ` ${ringOnClass}`
												: ''
										}`}
									>
										<img
											className={imgClass}
											src={
												badge.unlocked
													? badge.onImg
													: badge.offImg
											}
											alt=""
										/>
										<span
											className={statusClass}
											style={{
												background: badge.unlocked
													? '#0a5f6b'
													: '#8a9aa1',
											}}
										>
											{badge.unlocked ? 'ON' : 'OFF'}
										</span>
									</div>
									<p className={badgeTitleClass}>
										{badge.title}
									</p>
									<p className={badgeHintClass}>
										{badge.hint}
									</p>
								</div>
							))}
						</div>
					</div>

					<button
						type="button"
						className={btnClass}
						style={{
							right: 0,
							opacity: canNext ? 1 : 0.35,
							cursor: canNext ? 'pointer' : 'not-allowed',
						}}
						aria-label="Next badges"
						disabled={!canNext}
						onClick={goNext}
					>
						›
					</button>
				</div>

				{pageCount > 1 ? (
					<div className={dotsClass}>
						{Array.from({ length: pageCount }).map((_, i) => (
							<button
								type="button"
								key={i}
								aria-label={`Go to slide ${i + 1}`}
								onClick={() => setIndex(i)}
								style={{
									width: index === i ? '1.1rem' : '0.45rem',
									height: '0.45rem',
									borderRadius: 999,
									border: 0,
									padding: 0,
									cursor: 'pointer',
									background:
										index === i ? '#0a5f6b' : '#c5d0d4',
									transition: 'width 0.2s ease',
								}}
							/>
						))}
					</div>
				) : null}
			</section>
		);
	};
};
