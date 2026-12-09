(RaiselyComponents, React) => {
	const { Button } = RaiselyComponents.Atoms;

	const defaults = {
		eyebrow: 'Pick your distance',
		heading: 'Choose your challenge',
		intro:
			'Set a goal that fits your fitness — or make your own. Register, get your free welcome pack, then swim and fundraise through November.',
		ctaLabel: 'Register for your challenge',
		ctaUrl: '/signup',
		c1Label: 'Beginner',
		c1Distance: '3km',
		c1Title: '3km Challenge',
		c1Text:
			'Perfect for first-timers or anyone after a fun, achievable goal.',
		c1Meta: '~4 laps / day in a 25m pool',
		c2Label: 'Intermediate',
		c2Distance: '15km',
		c2Title: '15km Challenge',
		c2Text:
			'Ideal for regular swimmers ready to push a little further for families.',
		c2Meta: '~20 laps / day in a 25m pool',
		c3Label: 'Advanced',
		c3Distance: '36km',
		c3Title: '36km Challenge',
		c3Text:
			'Our ultimate challenge for experienced swimmers who want to go the distance.',
		c3Meta: '~48 laps / day in a 25m pool',
	};

	return (props) => {
		const values = props.getValues() || {};
		const challenges = [
			{
				label: values.c1Label || defaults.c1Label,
				distance: values.c1Distance || defaults.c1Distance,
				title: values.c1Title || defaults.c1Title,
				text: values.c1Text || defaults.c1Text,
				meta: values.c1Meta || defaults.c1Meta,
				featured: false,
			},
			{
				label: values.c2Label || defaults.c2Label,
				distance: values.c2Distance || defaults.c2Distance,
				title: values.c2Title || defaults.c2Title,
				text: values.c2Text || defaults.c2Text,
				meta: values.c2Meta || defaults.c2Meta,
				featured: true,
			},
			{
				label: values.c3Label || defaults.c3Label,
				distance: values.c3Distance || defaults.c3Distance,
				title: values.c3Title || defaults.c3Title,
				text: values.c3Text || defaults.c3Text,
				meta: values.c3Meta || defaults.c3Meta,
				featured: false,
			},
		];

		return (
			<section className="sfk-section sfk-challenges">
				<div className="sfk-wrap">
					<p className="sfk-eyebrow">
						{values.eyebrow || defaults.eyebrow}
					</p>
					<h2 className="sfk-section__title">
						{values.heading || defaults.heading}
					</h2>
					<p className="sfk-section__intro">
						{values.intro || defaults.intro}
					</p>
					<div className="sfk-challenges__grid">
						{challenges.map((c) => (
							<article
								className={`sfk-challenge${
									c.featured ? ' sfk-challenge--featured' : ''
								}`}
								key={c.title}
							>
								{c.featured ? (
									<span className="sfk-challenge__badge">
										Most popular
									</span>
								) : null}
								<p className="sfk-challenge__label">{c.label}</p>
								<p className="sfk-challenge__distance">
									{c.distance}
								</p>
								<h3 className="sfk-challenge__title">{c.title}</h3>
								<p className="sfk-challenge__text">{c.text}</p>
								<p className="sfk-challenge__meta">{c.meta}</p>
							</article>
						))}
					</div>
					<div className="sfk-section__cta">
						<Button
							theme="primary"
							href={values.ctaUrl || defaults.ctaUrl}
						>
							{values.ctaLabel || defaults.ctaLabel}
						</Button>
					</div>
				</div>
			</section>
		);
	};
};
