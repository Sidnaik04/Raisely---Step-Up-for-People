(RaiselyComponents, React) => {
	const defaults = {
		heading: 'Comfort, care and stability',
		intro:
			'Support and care for families, helping them stay strong and promote healing. Our essential services give families a community of support, warm meals, and a place to rest.',
		p1Title: 'Learning Program',
		p1Text:
			'A dedicated Learning Program that supports more than 200 students each year, helping sick or injured children and their siblings stay engaged with their education and build confidence as they return to the classroom.',
		p2Title: 'Family Rooms',
		p2Text:
			'Two Family Room Programs at Sydney Children’s Hospital and Wollongong Hospital — offering meals, laundry facilities, quiet spaces and a place for families to rest close to their child’s bedside.',
	};

	return (props) => {
		const values = props.getValues() || {};
		const programs = [
			{
				title: values.p1Title || defaults.p1Title,
				text: values.p1Text || defaults.p1Text,
			},
			{
				title: values.p2Title || defaults.p2Title,
				text: values.p2Text || defaults.p2Text,
			},
		];

		return (
			<section className="sfk-section sfk-programs">
				<div className="sfk-wrap">
					<h2 className="sfk-section__title">
						{values.heading || defaults.heading}
					</h2>
					<p className="sfk-section__intro">
						{values.intro || defaults.intro}
					</p>
					<div className="sfk-programs__grid">
						{programs.map((p) => (
							<article className="sfk-program" key={p.title}>
								<h3 className="sfk-program__title">{p.title}</h3>
								<p className="sfk-program__text">{p.text}</p>
							</article>
						))}
					</div>
				</div>
			</section>
		);
	};
};
