(RaiselyComponents, React) => {
	const defaults = {
		heading: 'Meet Aubrey and her family',
		body:
			'Aubrey was only 15 months old when she was diagnosed with a Teratoma tumour. After being turned away from hospitals three times, her family was flown to the city for treatment, leaving their home behind with no idea where they would live or how they would cope.\n\nFor 193 nights and counting, Designerds House has been their safe haven. For her parents, it’s a place where the weight is lifted, where they can get a hot, home-cooked meal and focus entirely on looking after their baby girl.\n\nFor Aubrey, it’s a place where she can just be a kid, playing outside with her toy trucks and her family right by her side.',
		quote:
			'“Designerds House is a friendly, safe, secure place to stay while going through the toughest situation in life.”',
		imageAlt: 'Family story',
		layout: 'image-left',
		image: 'https://thumbs.dreamstime.com/b/sick-child-4257208.jpg',
	};

	return (props) => {
		const values = props.getValues() || {};
		const heading = values.heading || defaults.heading;
		const body = values.body || defaults.body;
		const quote = values.quote || defaults.quote;
		const image = values.image || defaults.image;
		const imageAlt = values.imageAlt || defaults.imageAlt;
		const layout = values.layout || defaults.layout;
		const paragraphs = body.split(/\n+/).filter(Boolean);

		return (
			<section
				className={`sfk-section sfk-story sfk-story--${layout}`}
			>
				<div className="sfk-wrap sfk-story__grid">
					{image ? (
						<div className="sfk-story__media">
							<img src={image} alt={imageAlt} />
						</div>
					) : (
						<div
							className="sfk-story__media sfk-story__media--placeholder"
							aria-hidden="true"
						/>
					)}
					<div className="sfk-story__copy">
						<h2 className="sfk-section__title">{heading}</h2>
						{paragraphs.map((p, i) => (
							<p className="sfk-story__text" key={i}>
								{p}
							</p>
						))}
						{quote ? (
							<blockquote className="sfk-story__quote">
								{quote}
							</blockquote>
						) : null}
					</div>
				</div>
			</section>
		);
	};
};
