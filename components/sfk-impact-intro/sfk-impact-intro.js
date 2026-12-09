(RaiselyComponents, React) => {
	const defaults = {
		heading: 'Help keep sick kids and their families together',
		text:
			"When a child is in hospital, families don't just visit — families stay. And we stay with them.",
	};

	return (props) => {
		const values = props.getValues() || {};

		return (
			<section className="sfk-section sfk-impact-intro">
				<div className="sfk-wrap sfk-impact-intro__inner">
					<h1 className="sfk-impact-intro__title">
						{values.heading || defaults.heading}
					</h1>
					<p className="sfk-impact-intro__text">
						{values.text || defaults.text}
					</p>
				</div>
			</section>
		);
	};
};
