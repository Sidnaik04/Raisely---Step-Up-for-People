(RaiselyComponents, React) => {
	const defaults = {
		eyebrow: 'Thank-you rewards',
		heading: 'Unlock rewards as you raise',
		intro:
			'Hit fundraising milestones and unlock Swim for Kids gear — while every dollar supports families at Designerds House.',
		i1Title: 'First donation',
		i1Amount: '$20+',
		i1Text:
			'Make (or receive) a first donation of $20+ and go in the draw for a $1,000 holiday park voucher.',
		i2Title: 'Fund a family night',
		i2Amount: '$190',
		i2Text:
			'Raise enough for a full night’s stay for a family — and receive a Swim for Kids bum bag.',
		i3Title: 'Beach towel',
		i3Amount: '$570',
		i3Text:
			'Unlock your free Swim for Kids beach towel when you reach this milestone.',
		i4Title: 'Sun cover',
		i4Amount: '$1,330',
		i4Text:
			'Reach the top tier and unlock your free car windscreen sun cover.',
	};

	return (props) => {
		const values = props.getValues() || {};
		const items = [
			{
				n: '01',
				title: values.i1Title || defaults.i1Title,
				amount: values.i1Amount || defaults.i1Amount,
				text: values.i1Text || defaults.i1Text,
			},
			{
				n: '02',
				title: values.i2Title || defaults.i2Title,
				amount: values.i2Amount || defaults.i2Amount,
				text: values.i2Text || defaults.i2Text,
			},
			{
				n: '03',
				title: values.i3Title || defaults.i3Title,
				amount: values.i3Amount || defaults.i3Amount,
				text: values.i3Text || defaults.i3Text,
			},
			{
				n: '04',
				title: values.i4Title || defaults.i4Title,
				amount: values.i4Amount || defaults.i4Amount,
				text: values.i4Text || defaults.i4Text,
			},
		];

		return (
			<section className="sfk-section sfk-incentives">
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
					<div className="sfk-incentives__grid">
						{items.map((item) => (
							<article className="sfk-incentive" key={item.n}>
								<div className="sfk-incentive__top">
									<span className="sfk-incentive__n">{item.n}</span>
									<span className="sfk-incentive__amount">
										{item.amount}
									</span>
								</div>
								<h3 className="sfk-incentive__title">
									{item.title}
								</h3>
								<p className="sfk-incentive__text">{item.text}</p>
							</article>
						))}
					</div>
				</div>
			</section>
		);
	};
};
