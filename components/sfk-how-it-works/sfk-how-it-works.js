(RaiselyComponents, React) => {
	const defaults = {
		eyebrow: 'Getting started',
		heading: 'How Swim for Kids works',
		intro:
			'Three simple steps. Sign up, raise support, and swim your way through November — every lap helps families stay together.',
		step1Title: 'Sign up & claim your pack',
		step1Text:
			'Create your fundraising page in minutes. We’ll send your free lavender swim cap, welcome letter and challenge calendar to get you started.',
		step2Title: 'Share & raise funds',
		step2Text:
			'Invite friends, family and colleagues to donate. Every dollar helps Designerds House provide a safe place for families with sick kids.',
		step3Title: 'Swim through November',
		step3Text:
			'Pick your distance, log your laps across the month, and celebrate milestones as you swim for something bigger than yourself.',
	};

	return (props) => {
		const values = props.getValues() || {};
		const steps = [
			{
				n: '1',
				title: values.step1Title || defaults.step1Title,
				text: values.step1Text || defaults.step1Text,
				icon: 'clipboard',
			},
			{
				n: '2',
				title: values.step2Title || defaults.step2Title,
				text: values.step2Text || defaults.step2Text,
				icon: 'heart',
			},
			{
				n: '3',
				title: values.step3Title || defaults.step3Title,
				text: values.step3Text || defaults.step3Text,
				icon: 'swim',
			},
		];

		const icons = {
			clipboard: (
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path
						fill="currentColor"
						d="M9 3h6a2 2 0 0 1 2 2h1a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h1a2 2 0 0 1 2-2zm0 2v1h6V5H9zm-1 5h8v2H8v-2zm0 4h8v2H8v-2z"
					/>
				</svg>
			),
			heart: (
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path
						fill="currentColor"
						d="M12 21s-6.7-4.3-9.3-7.5C.7 11.2 1.1 7.8 3.6 6.1c2-1.4 4.7-.9 6.2 1l2.2 2.4 2.2-2.4c1.5-1.9 4.2-2.4 6.2-1 2.5 1.7 2.9 5.1.9 7.4C18.7 16.7 12 21 12 21z"
					/>
				</svg>
			),
			swim: (
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path
						fill="currentColor"
						d="M2 17c1.3 0 2.1-.5 2.9-1 .8.5 1.6 1 2.9 1s2.1-.5 2.9-1c.8.5 1.6 1 2.9 1s2.1-.5 2.9-1c.8.5 1.6 1 2.9 1v2c-1.5 0-2.6-.5-3.5-1-.9.5-2 1-3.5 1s-2.6-.5-3.5-1c-.9.5-2 1-3.5 1s-2.6-.5-3.5-1c-.9.5-2 1-3.5 1v-2zm0-4c1.3 0 2.1-.5 2.9-1 .8.5 1.6 1 2.9 1s2.1-.5 2.9-1c.8.5 1.6 1 2.9 1s2.1-.5 2.9-1c.8.5 1.6 1 2.9 1v2c-1.5 0-2.6-.5-3.5-1-.9.5-2 1-3.5 1s-2.6-.5-3.5-1c-.9.5-2 1-3.5 1s-2.6-.5-3.5-1c-.9.5-2 1-3.5 1v-2zm14.5-6.5A2.5 2.5 0 1 1 19 8.99 2.5 2.5 0 0 1 16.5 6.5zM7.6 11.2l5.2-3.1c.9 1.3 2.3 2.2 4 2.4l-6.4 3.8c-1.2.7-2.8.4-3.6-.7-.3-.5-.3-1.1 0-1.6.2-.3.5-.6.8-.8z"
					/>
				</svg>
			),
		};

		return (
			<section className="sfk-section sfk-how">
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
					<div className="sfk-how__grid">
						{steps.map((step) => (
							<div className="sfk-how__step" key={step.n}>
								<div className="sfk-how__top">
									<span className="sfk-how__icon">
										{icons[step.icon]}
									</span>
									<span className="sfk-how__num">
										Step {step.n}
									</span>
								</div>
								<h3 className="sfk-how__title">{step.title}</h3>
								<p className="sfk-how__text">{step.text}</p>
							</div>
						))}
					</div>
				</div>
			</section>
		);
	};
};
