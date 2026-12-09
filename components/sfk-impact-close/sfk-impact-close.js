(RaiselyComponents, React) => {
	const { Button } = RaiselyComponents.Atoms;

	const defaults = {
		heading: 'You make it possible',
		text:
			'Every dollar you raise directly supports these essential services. You’re not just a swimmer — you’re a lifeline. Together, we can continue to provide hope, comfort and care to families when they need it most.',
		primaryLabel: 'Register Now',
		primaryUrl: '/signup',
		secondaryLabel: 'Donate',
		secondaryUrl: '/donate',
	};

	return (props) => {
		const values = props.getValues() || {};

		return (
			<section className="sfk-section sfk-impact-close">
				<div className="sfk-wrap sfk-impact-close__inner">
					<h2 className="sfk-impact-close__title">
						{values.heading || defaults.heading}
					</h2>
					<p className="sfk-impact-close__text">
						{values.text || defaults.text}
					</p>
					<div className="sfk-impact-close__actions">
						<Button
							theme="primary"
							href={values.primaryUrl || defaults.primaryUrl}
						>
							{values.primaryLabel || defaults.primaryLabel}
						</Button>
						<Button
							theme="secondary"
							href={values.secondaryUrl || defaults.secondaryUrl}
						>
							{values.secondaryLabel || defaults.secondaryLabel}
						</Button>
					</div>
				</div>
			</section>
		);
	};
};
