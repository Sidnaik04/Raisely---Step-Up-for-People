(RaiselyComponents, React) => {
	const { Button } = RaiselyComponents.Atoms;

	const defaults = {
		eyebrow: 'Why it matters',
		heading: 'Help sick kids and their families stay together',
		body:
			'When a child is seriously ill, families need more than hospital visits — they need a place to stay close, rest, and keep life a little more normal. Designerds House gives them that support.',
		body2:
			'By joining Swim for Kids, your fundraising helps provide accommodation, meals and practical care so families can focus on what matters most: being there for their child.',
		packEyebrow: 'Free welcome pack',
		packHeading: 'Everything you need to dive in',
		item1: 'Limited edition lavender Swim for Kids swim cap',
		item2: 'Personal welcome letter to kick off your challenge',
		item3: 'Month-long Swim for Kids challenge calendar',
		note: 'New to swimming or already training hard — there’s a distance for you.',
		ctaLabel: 'Register Now',
		ctaUrl: '/signup',
		image:
			'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80',
		imageAlt: 'Swimmer in a pool',
	};

	return (props) => {
		const values = props.getValues() || {};
		const items = [
			values.item1 || defaults.item1,
			values.item2 || defaults.item2,
			values.item3 || defaults.item3,
		];
		const image = values.image || defaults.image;

		return (
			<section className="sfk-section sfk-mission">
				<div className="sfk-wrap sfk-mission__grid">
					<div className="sfk-mission__copy">
						<p className="sfk-eyebrow">
							{values.eyebrow || defaults.eyebrow}
						</p>
						<h2 className="sfk-section__title">
							{values.heading || defaults.heading}
						</h2>
						<p className="sfk-mission__body">
							{values.body || defaults.body}
						</p>
						<p className="sfk-mission__body">
							{values.body2 || defaults.body2}
						</p>
						<p className="sfk-mission__note">
							{values.note || defaults.note}
						</p>
						<Button
							theme="primary"
							href={values.ctaUrl || defaults.ctaUrl}
						>
							{values.ctaLabel || defaults.ctaLabel}
						</Button>
					</div>

					<div className="sfk-mission__aside">
						{image ? (
							<div className="sfk-mission__media">
								<img
									src={image}
									alt={values.imageAlt || defaults.imageAlt}
								/>
							</div>
						) : null}
						<div className="sfk-mission__pack">
							<p className="sfk-mission__pack-eyebrow">
								{values.packEyebrow || defaults.packEyebrow}
							</p>
							<h3 className="sfk-mission__pack-title">
								{values.packHeading || defaults.packHeading}
							</h3>
							<ul className="sfk-mission__list">
								{items.map((item) => (
									<li key={item}>
										<span className="sfk-mission__check" aria-hidden="true">
											✓
										</span>
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</section>
		);
	};
};
