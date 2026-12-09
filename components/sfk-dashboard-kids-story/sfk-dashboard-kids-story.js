(RaiselyComponents, React) => {
	const { useState } = React;
	const { css } = RaiselyComponents;

	const oceanDeep = '#074852';
	const share = '#f0c93a';

	const styles = {
		card: css`
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			padding: 1.5rem 1.35rem 1.4rem;
			border-radius: 22px;
			display: flex;
			flex-direction: column;
			color: #fff;
			background:
				radial-gradient(
					circle at top right,
					rgba(255, 255, 255, 0.2),
					transparent 45%
				),
				linear-gradient(165deg, #127484 0%, ${oceanDeep} 100%);
		`,
		title: css`
			margin: 0 0 1.25rem;
			text-align: center;
			font-size: 1.45rem;
			line-height: 1.2;
			font-weight: 800;
			letter-spacing: -0.02em;
			color: #fff;
		`,
		intro: css`
			margin: -0.5rem 0 1.25rem;
			text-align: center;
			color: rgba(255, 255, 255, 0.9);
			line-height: 1.55;
			font-size: 0.98rem;
		`,
		slider: css`
			position: relative;
			display: grid;
			grid-template-columns: 40px 1fr 40px;
			gap: 0.35rem;
			align-items: center;
			@media (max-width: 767px) {
				grid-template-columns: 32px 1fr 32px;
			}
		`,
		nav: css`
			appearance: none;
			border: 0;
			width: 40px;
			height: 40px;
			border-radius: 999px;
			background: rgba(255, 255, 255, 0.18);
			color: #fff;
			font-size: 1.6rem;
			line-height: 1;
			cursor: pointer;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			transition: background 0.2s ease;
			&:hover {
				background: rgba(255, 255, 255, 0.28);
			}
		`,
		slide: css`
			text-align: center;
		`,
		image: css`
			width: 100%;
			max-width: 320px;
			height: auto;
			aspect-ratio: 3 / 2;
			object-fit: cover;
			border-radius: 16px;
			margin: 0 auto 1rem;
			display: block;
			box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
		`,
		text: css`
			max-width: 28rem;
			margin: 0 auto;
			text-align: center;
			p {
				margin: 0 0 0.65rem;
				color: rgba(255, 255, 255, 0.92);
				line-height: 1.55;
				font-size: 0.92rem;
			}
		`,
		dots: css`
			display: flex;
			justify-content: center;
			gap: 0.4rem;
			margin-top: 1rem;
		`,
		dot: css`
			width: 8px;
			height: 8px;
			border-radius: 999px;
			background: rgba(255, 255, 255, 0.35);
		`,
		dotActive: css`
			background: ${share};
			width: 18px;
		`,
	};

	const DEFAULT_STORIES = [
		{
			id: 'maya',
			image: 'https://placehold.co/420x280/0a5f6b/ffffff?text=Maya',
			paras: [
				'Maya loves the water and dreams of racing her first school carnival.',
				'While her little brother recovers in hospital, her family stays nearby so she never misses bedtime stories.',
				'Your fundraising helps keep families like Maya’s close when it matters most.',
			],
		},
		{
			id: 'noah',
			image: 'https://placehold.co/420x280/7d6aa8/ffffff?text=Noah',
			paras: [
				'Noah is a quiet builder of Lego cities — and a fierce pool-noodle champion.',
				'Long treatment days are easier when mum and dad can sleep just down the hall.',
				'Every kilometre you swim helps fund that home-away-from-home support.',
			],
		},
		{
			id: 'zara',
			image: 'https://placehold.co/420x280/e8a838/1a2b32?text=Zara',
			paras: [
				'Zara’s laugh fills any room — especially when someone brings stickers.',
				'Her grandparents travel interstate each week so her parents can tag-team care.',
				'Swim for Kids fundraising helps cover the practical support families rely on.',
			],
		},
	];

	return (props) => {
		const values = props.getValues() || {};
		const [index, setIndex] = useState(0);
		const stories = DEFAULT_STORIES;
		const total = stories.length;
		const story = stories[index] || stories[0];

		return (
			<section className={styles.card}>
				<h2 className={styles.title}>
					{values.heading || 'Meet Our Kids'}
				</h2>
				<p className={styles.intro}>
					{values.intro ||
						'Meet the brave kids you’ll be helping by swimming and fundraising this November.'}
				</p>

				<div className={styles.slider}>
					<button
						type="button"
						className={styles.nav}
						onClick={() =>
							setIndex((i) => (i - 1 + total) % total)
						}
						aria-label="Previous story"
					>
						‹
					</button>

					<article className={styles.slide} key={story.id}>
						<img
							className={styles.image}
							src={story.image}
							alt=""
						/>
						<div className={styles.text}>
							{story.paras.map((p) => (
								<p key={p}>{p}</p>
							))}
						</div>
					</article>

					<button
						type="button"
						className={styles.nav}
						onClick={() => setIndex((i) => (i + 1) % total)}
						aria-label="Next story"
					>
						›
					</button>
				</div>

				<div className={styles.dots} aria-hidden="true">
					{stories.map((s, i) => (
						<span
							key={s.id}
							className={`${styles.dot}${
								i === index ? ` ${styles.dotActive}` : ''
							}`}
						/>
					))}
				</div>
			</section>
		);
	};
};
