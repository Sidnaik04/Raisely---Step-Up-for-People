(RaiselyComponents, React) => {
	const { useState, useEffect, useRef } = React;
	const { css } = RaiselyComponents;
	const { displayCurrency } = RaiselyComponents.Common;

	const RED = '#c8102e';
	const RED_DARK = '#9e0c24';
	const GREEN = '#1f7a3f';
	const GREEN_SOFT = '#e8f5ec';

	const defaults = {
		heading: 'Choose your Christmas gift',
		intro:
			'Pick a gift amount, then multiply it to give even more joy this Christmas.',
		monthlyHint: 'Support kids year-round',
		popularLabel: 'Most Popular',
		ctaLabel: 'Continue to donate',
		gifts: [
			{
				amount: 30,
				title: 'Cosy Christmas',
				text: 'Your gift can provide warm clothes for {qty} child this Christmas.',
				icon: 'coat',
				popular: false,
			},
			{
				amount: 50,
				title: 'Everyday Essentials',
				text: 'Your gift can provide clothing, shoes and school supplies for {qty} child.',
				icon: 'gift',
				popular: false,
			},
			{
				amount: 100,
				title: 'Family Christmas',
				text: 'Your gift can sponsor a full Christmas pack for {qty} family.',
				icon: 'family',
				popular: true,
			},
			{
				amount: 200,
				title: 'Healthy Futures',
				text: 'Your gift can cover vital medication and care for {qty} child.',
				icon: 'health',
				popular: false,
			},
		],
	};

	const pluralise = (text, qty) => {
		const n = Math.max(1, qty);
		const withQty = text.replace(/\{qty\}/g, String(n));
		if (n === 1) return withQty;
		return withQty
			.replace(/\b(\d+)\s+child\b/gi, '$1 children')
			.replace(/\b(\d+)\s+family\b/gi, '$1 families')
			.replace(/\ba child\b/gi, `${n} children`)
			.replace(/\ba family\b/gi, `${n} families`)
			.replace(/\bone child\b/gi, `${n} children`)
			.replace(/\bone family\b/gi, `${n} families`);
	};

	const Icon = ({ name, className }) => {
		const common = {
			viewBox: '0 0 48 48',
			fill: 'none',
			stroke: 'currentColor',
			strokeWidth: 2.2,
			strokeLinecap: 'round',
			strokeLinejoin: 'round',
			className,
			'aria-hidden': true,
		};
		if (name === 'coat') {
			return (
				<svg {...common}>
					<path d="M16 14c0-4 3.5-8 8-8s8 4 8 8" />
					<path d="M16 14l-6 8v18h28V22l-6-8" />
					<path d="M24 14v26" />
					<path d="M18 22h12" />
				</svg>
			);
		}
		if (name === 'family') {
			return (
				<svg {...common}>
					<circle cx="16" cy="14" r="4" />
					<circle cx="32" cy="14" r="4" />
					<path d="M8 40v-6c0-4 3.5-7 8-7s8 3 8 7v6" />
					<path d="M24 40v-5c0-3.5 3-6.5 7-6.5s7 3 7 6.5v5" />
					<circle cx="24" cy="20" r="3.5" />
				</svg>
			);
		}
		if (name === 'health') {
			return (
				<svg {...common}>
					<path d="M24 42s-14-8.5-14-20a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 11.5-14 20-14 20z" />
					<path d="M24 18v10" />
					<path d="M19 23h10" />
				</svg>
			);
		}
		if (name === 'heart') {
			return (
				<svg {...common}>
					<path d="M24 42s-14-8.5-14-20a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 11.5-14 20-14 20z" />
				</svg>
			);
		}
		if (name === 'star') {
			return (
				<svg {...common}>
					<path d="M24 6l4.5 11.5H40l-9.5 7 3.5 11.5L24 29l-10 7 3.5-11.5L8 17.5h11.5z" />
				</svg>
			);
		}
		return (
			<svg {...common}>
				<rect x="8" y="18" width="32" height="22" rx="2" />
				<path d="M8 26h32" />
				<path d="M24 18v22" />
				<path d="M24 18c-4-6-10-6-10-2s4 4 10 2z" />
				<path d="M24 18c4-6 10-6 10-2s-4 4-10 2z" />
			</svg>
		);
	};

	const clickFrequency = (monthly) => {
		try {
			const form = document.querySelector('.donation-form');
			if (!form) return false;
			// Only Raisely's frequency buttons — never our custom toggle
			const buttons = Array.from(
				form.querySelectorAll(
					'.donation-form__amount-type > .donation-form__amount-type-btn'
				)
			);
			const target = buttons.find((btn) => {
				const t = (btn.textContent || '').toLowerCase();
				if (monthly) return t.includes('month');
				return (
					t.includes('one') || t.includes('once') || t.includes('time')
				);
			});
			if (!target) return false;
			const isInactive = (target.className || '').includes('--inactive');
			if (!isInactive) return true;
			// Defer so our React state commit finishes before Raisely re-renders
			window.setTimeout(() => {
				try {
					target.click();
				} catch (e) {
					/* ignore */
				}
			}, 0);
			return true;
		} catch (e) {
			return false;
		}
	};

	const setAmountButtonsHidden = (hidden) => {
		const style = document.querySelector('style[data-dag-gift-amounts]');
		if (!style) return;
		style.disabled = !hidden;
	};

	/**
	 * Raisely only advances past step 1 when a preset amount *button* is clicked.
	 * Filling the custom amount input does not move to the next step.
	 * So we temporarily reveal buttons, ensure our total exists as a preset,
	 * click it, then hide buttons again.
	 */
	const advanceDonationForm = (totalDollars, monthly) => {
		const form = document.querySelector('.donation-form');
		if (!form || typeof window.setCampaignConfig !== 'function') {
			form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}

		const cents = Math.round(Number(totalDollars) * 100);
		const interval = monthly ? 'MONTH' : 'ONCE';
		const existing = window.campaign?.config?.amounts || [];

		const nextAmounts = existing.map((group) => {
			if (group.interval !== interval || group.count !== 1) return group;
			const already = (group.amounts || []).some((a) => a.amount === cents);
			if (already) return group;
			return {
				...group,
				amounts: [
					{ amount: cents, title: '', image: '', description: '' },
					...(group.amounts || []),
				],
			};
		});

		window.setCampaignConfig('amounts', nextAmounts);
		clickFrequency(monthly);
		setAmountButtonsHidden(false);
		form.scrollIntoView({ behavior: 'smooth', block: 'center' });

		window.setTimeout(() => {
			const group = (window.campaign?.config?.amounts || []).find(
				(g) => g.interval === interval && g.count === 1
			);
			const idx = (group?.amounts || []).findIndex((a) => a.amount === cents);
			const buttons = Array.from(
				form.querySelectorAll('.donation-form__amount-btn')
			);
			const match =
				(idx >= 0 && buttons[idx]) ||
				buttons.find((_, i) => group?.amounts?.[i]?.amount === cents) ||
				buttons[0];

			if (match) match.click();

			window.setTimeout(() => setAmountButtonsHidden(true), 400);
		}, 180);
	};

	const scrollToDonationForm = () => {
		const form = document.querySelector('.donation-form');
		if (form) {
			form.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}
	};

	return (props) => {
		const values = props.getValues() || {};
		const { campaign } = useRaisely();
		const currency =
			(campaign && (campaign.currency || campaign.config?.currency)) ||
			'AUD';

		const gifts = [1, 2, 3, 4].map((n, i) => {
			const d = defaults.gifts[i];
			const amount = parseFloat(values[`g${n}Amount`]) || d.amount;
			return {
				id: `g${n}`,
				amount,
				title: values[`g${n}Title`] || d.title,
				text: values[`g${n}Text`] || d.text,
				icon: values[`g${n}Icon`] || d.icon,
				popular:
					n === 3
						? (values.g3Popular || 'yes') === 'yes'
						: d.popular,
			};
		});

		const popularIndex = Math.max(
			0,
			gifts.findIndex((g) => g.popular)
		);
		const [selectedIndex, setSelectedIndex] = useState(
			popularIndex >= 0 ? popularIndex : 2
		);
		const [qty, setQty] = useState(1);
		const [monthly, setMonthly] = useState(false);
		const [pulse, setPulse] = useState(false);
		const [burstKey, setBurstKey] = useState(0);
		const [displayTotal, setDisplayTotal] = useState(0);
		const animRef = useRef(null);

		const selected = gifts[selectedIndex] || gifts[0];
		const total = Math.round(selected.amount * qty * 100) / 100;
		const syncOn = (values.syncToForm || 'yes') === 'yes';
		const hideDefaults = (values.hideDefaultAmounts || 'yes') === 'yes';

		const triggerIncreaseEffect = () => {
			setPulse(true);
			setBurstKey((k) => k + 1);
			window.setTimeout(() => setPulse(false), 450);
		};

		const animateTotal = (from, to) => {
			if (animRef.current) window.cancelAnimationFrame(animRef.current);
			const start = performance.now();
			const duration = 320;
			const tick = (now) => {
				const t = Math.min(1, (now - start) / duration);
				const eased = 1 - Math.pow(1 - t, 3);
				setDisplayTotal(from + (to - from) * eased);
				if (t < 1) animRef.current = window.requestAnimationFrame(tick);
			};
			animRef.current = window.requestAnimationFrame(tick);
		};

		useEffect(() => {
			animateTotal(displayTotal, total);
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [total]);

		useEffect(() => {
			if (!hideDefaults) return undefined;
			const style = document.createElement('style');
			style.setAttribute('data-dag-gift-amounts', 'true');
			style.textContent = `
				.donation-form .donation-form__amount-type {
					display: none !important;
				}
				.donation-form .donation-form__amount-btn,
				.donation-form .donation-form__amount-btn__wrapper,
				.donation-form [class*="amount-btn"]:not([class*="amount-type"]) {
					display: none !important;
				}
				/* Visually merge gift picker + form into one card */
				.page--home .dag-gift-amounts {
					margin-bottom: 0 !important;
					border-bottom-left-radius: 0 !important;
					border-bottom-right-radius: 0 !important;
					padding-bottom: 0.75rem !important;
				}
				.page--home .donation-form {
					border-top-left-radius: 0 !important;
					border-top-right-radius: 0 !important;
					margin-top: 0 !important;
				}
				.page--home .donation-form__header h4 {
					display: none !important;
				}
			`;
			document.head.appendChild(style);
			document.body.classList.add('dag-gift-amounts--active');
			return () => {
				style.remove();
				document.body.classList.remove('dag-gift-amounts--active');
			};
		}, [hideDefaults]);

		const selectGift = (index) => {
			setSelectedIndex(index);
			setQty(1);
			triggerIncreaseEffect();
		};

		const bumpQty = (delta) => {
			setQty((q) => {
				const next = Math.min(20, Math.max(1, q + delta));
				if (next > q) triggerIncreaseEffect();
				return next;
			});
		};

		const root = css`
			--dag-red: ${RED};
			--dag-red-dark: ${RED_DARK};
			--dag-green: ${GREEN};
			box-sizing: border-box;
			width: 100%;
			padding: 1.25rem 1rem 1.5rem;
			background: #fff;
			border-radius: 16px;
			* {
				box-sizing: border-box;
			}
		`;

		const heading = css`
			margin: 0 0 0.35rem;
			color: ${RED_DARK};
			font-size: 1.45rem;
			line-height: 1.2;
			font-weight: 800;
			letter-spacing: -0.02em;
		`;

		const intro = css`
			margin: 0 0 1.1rem;
			color: #3a3a3a;
			font-size: 0.95rem;
			line-height: 1.5;
		`;

		const toggleWrap = css`
			display: flex;
			justify-content: center;
			margin-bottom: 0.35rem;
		`;

		const toggle = css`
			display: inline-flex;
			border: 1.5px solid ${RED};
			border-radius: 999px;
			overflow: hidden;
			background: #fff;
		`;

		const toggleBtn = css`
			appearance: none;
			border: 0;
			min-width: 6.5rem;
			padding: 0.55rem 1.1rem;
			font-size: 0.92rem;
			font-weight: 700;
			cursor: pointer;
			background: #fff;
			color: #222;
			transition: background 0.2s ease, color 0.2s ease;
		`;

		const toggleActive = css`
			background: ${RED};
			color: #fff;
		`;

		const hint = css`
			display: flex;
			justify-content: flex-end;
			align-items: center;
			gap: 0.35rem;
			margin: 0.15rem 0 1rem;
			color: ${GREEN};
			font-size: 0.78rem;
			font-weight: 700;
			font-style: italic;
		`;

		const list = css`
			display: flex;
			flex-direction: column;
			gap: 0.65rem;
		`;

		const row = css`
			display: flex;
			gap: 0.45rem;
			align-items: stretch;
		`;

		const card = css`
			position: relative;
			display: grid;
			grid-template-columns: 3.5rem 1fr;
			gap: 0.85rem;
			align-items: center;
			flex: 1 1 auto;
			min-width: 0;
			padding: 1rem 1rem;
			text-align: left;
			border: 1.5px solid ${RED};
			border-radius: 10px;
			background: #fff;
			color: inherit;
			cursor: pointer;
			transition: transform 0.2s ease, box-shadow 0.2s ease,
				background 0.2s ease, color 0.2s ease;
			&:hover {
				box-shadow: 0 6px 18px rgba(200, 16, 46, 0.12);
			}
		`;

		const cardSelected = css`
			background: ${RED};
			color: #fff !important;
			box-shadow: 0 10px 24px rgba(200, 16, 46, 0.28);
			p,
			span {
				color: #fff !important;
			}
			svg {
				color: #fff !important;
				stroke: #fff !important;
			}
		`;

		const cardPulse = css`
			animation: dagGiftPulse 0.45s ease;
			@keyframes dagGiftPulse {
				0% {
					transform: scale(1);
				}
				40% {
					transform: scale(1.03);
				}
				100% {
					transform: scale(1);
				}
			}
		`;

		const iconWrap = css`
			width: 3.5rem;
			height: 3.5rem;
			display: flex;
			align-items: center;
			justify-content: center;
			color: ${RED};
			svg {
				width: 2.7rem;
				height: 2.7rem;
			}
		`;

		const iconSelected = css`
			color: #fff;
		`;

		const amountText = css`
			margin: 0;
			font-size: 1.55rem;
			font-weight: 800;
			line-height: 1.1;
			color: ${RED};
		`;

		const amountSelected = css`
			color: #fff !important;
		`;

		const titleText = css`
			margin: 0.2rem 0 0.15rem;
			font-size: 0.98rem;
			font-weight: 700;
			opacity: 0.9;
		`;

		const desc = css`
			margin: 0;
			font-size: 0.9rem;
			line-height: 1.4;
			color: #333;
		`;

		const descSelected = css`
			color: rgba(255, 255, 255, 0.95);
		`;

		const badge = css`
			position: absolute;
			left: -0.35rem;
			top: -0.55rem;
			z-index: 2;
			padding: 0.25rem 0.6rem 0.3rem;
			border-radius: 999px;
			background: ${GREEN};
			color: #fff;
			font-size: 0.72rem;
			font-weight: 800;
			letter-spacing: 0.02em;
			box-shadow: 0 4px 10px rgba(31, 122, 63, 0.35);
			transform: rotate(-6deg);
		`;

		const qtyBox = css`
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 0.2rem;
			min-width: 4.25rem;
			padding: 0.45rem 0.4rem;
			border: 1.5px solid ${RED};
			border-radius: 8px;
			background: #fff;
			align-self: stretch;
			animation: dagQtyIn 0.25s ease;
			@keyframes dagQtyIn {
				from {
					opacity: 0;
					transform: translateX(6px);
				}
				to {
					opacity: 1;
					transform: none;
				}
			}
		`;

		const qtyCount = css`
			display: flex;
			align-items: baseline;
			justify-content: center;
			gap: 0.12rem;
			line-height: 1;
		`;

		const qtyLabel = css`
			font-size: 1rem;
			font-weight: 800;
			color: #222;
		`;

		const qtyValue = css`
			min-width: 1.15rem;
			text-align: center;
			font-size: 1.25rem;
			font-weight: 800;
			color: ${RED};
		`;

		const qtyControls = css`
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: center;
			gap: 0.2rem;
			width: 100%;
			border-top: 1px solid #eee;
			padding-top: 0.25rem;
		`;

		const qtyBtn = css`
			appearance: none;
			border: 0;
			background: transparent;
			flex: 1;
			min-width: 1.7rem;
			height: 1.7rem;
			line-height: 1;
			font-size: 1.2rem;
			font-weight: 700;
			color: ${RED};
			cursor: pointer;
			border-radius: 5px;
			&:hover {
				background: ${GREEN_SOFT};
			}
			&:disabled {
				opacity: 0.35;
				cursor: not-allowed;
			}
		`;

		const totalBar = css`
			display: flex;
			justify-content: space-between;
			align-items: center;
			gap: 0.75rem;
			margin-top: 1rem;
			padding: 0.85rem 1rem;
			border-radius: 12px;
			background: linear-gradient(135deg, ${GREEN_SOFT}, #fff8f8);
			border: 1px solid rgba(200, 16, 46, 0.12);
		`;

		const totalLabel = css`
			margin: 0;
			font-size: 0.82rem;
			color: #444;
		`;

		const totalValue = css`
			margin: 0;
			font-size: 1.35rem;
			font-weight: 800;
			color: ${RED};
			transition: transform 0.2s ease;
		`;

		const totalBump = css`
			animation: dagTotalBump 0.4s ease;
			@keyframes dagTotalBump {
				0% {
					transform: scale(1);
				}
				35% {
					transform: scale(1.12);
				}
				100% {
					transform: scale(1);
				}
			}
		`;

		const cta = css`
			appearance: none;
			width: 100%;
			margin-top: 0.85rem;
			padding: 0.85rem 1rem;
			border: 0;
			border-radius: 999px;
			background: ${RED};
			color: #fff;
			font-size: 0.95rem;
			font-weight: 800;
			letter-spacing: 0.04em;
			text-transform: uppercase;
			cursor: pointer;
			transition: background 0.2s ease, transform 0.15s ease;
			&:hover {
				background: ${RED_DARK};
				transform: translateY(-1px);
			}
		`;

		const burst = css`
			pointer-events: none;
			position: absolute;
			right: 0.5rem;
			top: 0.35rem;
			font-size: 0.72rem;
			font-weight: 800;
			color: ${GREEN};
			animation: dagBurst 0.7s ease forwards;
			@keyframes dagBurst {
				0% {
					opacity: 0;
					transform: translateY(6px) scale(0.8);
				}
				20% {
					opacity: 1;
				}
				100% {
					opacity: 0;
					transform: translateY(-18px) scale(1.05);
				}
			}
		`;

		const impactLine = pluralise(selected.text, qty);

		return (
			<section className={`dag-gift-amounts ${root}`}>
				<h2 className={heading}>
					{values.heading || defaults.heading}
				</h2>
				<p className={intro}>{values.intro || defaults.intro}</p>

				<div className={toggleWrap}>
					<div
						className={toggle}
						role="group"
						aria-label="Donation frequency"
					>
						<button
							type="button"
							className={`${toggleBtn}${
								!monthly ? ` ${toggleActive}` : ''
							}`}
							aria-pressed={!monthly}
							onClick={() => {
								setMonthly(false);
								if (syncOn) clickFrequency(false);
							}}
						>
							Once
						</button>
						<button
							type="button"
							className={`${toggleBtn}${
								monthly ? ` ${toggleActive}` : ''
							}`}
							aria-pressed={monthly}
							onClick={() => {
								setMonthly(true);
								if (syncOn) clickFrequency(true);
							}}
						>
							Monthly
						</button>
					</div>
				</div>
				{!monthly ? (
					<p className={hint}>
						<span aria-hidden="true">↗</span>
						{values.monthlyHint || defaults.monthlyHint}
					</p>
				) : (
					<div style={{ height: '1rem' }} />
				)}

				<div className={list}>
					{gifts.map((gift, index) => {
						const isSelected = index === selectedIndex;
						const showQty = isSelected;
						return (
							<div className={row} key={gift.id}>
								<button
									type="button"
									className={`${card}${
										isSelected ? ` ${cardSelected}` : ''
									}${
										isSelected && pulse
											? ` ${cardPulse}`
											: ''
									}`}
									aria-pressed={isSelected}
									onClick={() => selectGift(index)}
								>
									{gift.popular ? (
										<span className={badge}>
											{values.popularLabel ||
												defaults.popularLabel}
										</span>
									) : null}
									{isSelected && burstKey > 0 ? (
										<span className={burst} key={burstKey}>
											+{qty} gift{qty > 1 ? 's' : ''}
										</span>
									) : null}
									<span
										className={`${iconWrap}${
											isSelected
												? ` ${iconSelected}`
												: ''
										}`}
									>
										<Icon name={gift.icon} />
									</span>
									<span>
										<p
											className={`${amountText}${
												isSelected
													? ` ${amountSelected}`
													: ''
											}`}
											style={{
												color: isSelected
													? '#ffffff'
													: RED,
											}}
										>
											{displayCurrency(
												gift.amount * 100,
												currency
											)}
											{monthly ? '/mo' : ''}
										</p>
										<p
											className={titleText}
											style={
												isSelected
													? { color: '#ffffff' }
													: undefined
											}
										>
											{gift.title}
										</p>
										<p
											className={`${desc}${
												isSelected
													? ` ${descSelected}`
													: ''
											}`}
											style={
												isSelected
													? { color: '#ffffff' }
													: undefined
											}
										>
											{isSelected
												? impactLine
												: pluralise(gift.text, 1)}
										</p>
									</span>
								</button>

								{showQty ? (
									<div
										className={qtyBox}
										aria-label="Gift quantity"
									>
										<div className={qtyCount}>
											<span className={qtyLabel}>×</span>
											<span className={qtyValue}>
												{qty}
											</span>
										</div>
										<div className={qtyControls}>
											<button
												type="button"
												className={qtyBtn}
												aria-label="Decrease quantity"
												onClick={(e) => {
													e.stopPropagation();
													bumpQty(-1);
												}}
												disabled={qty <= 1}
											>
												−
											</button>
											<button
												type="button"
												className={qtyBtn}
												aria-label="Increase quantity"
												onClick={(e) => {
													e.stopPropagation();
													bumpQty(1);
												}}
												disabled={qty >= 20}
											>
												+
											</button>
										</div>
									</div>
								) : null}
							</div>
						);
					})}
				</div>

				<div className={totalBar}>
					<p className={totalLabel}>
						{qty}× {selected.title}
						{monthly ? ' / month' : ''}
					</p>
					<p
						className={`${totalValue}${
							pulse ? ` ${totalBump}` : ''
						}`}
					>
						{displayCurrency(
							Math.round(displayTotal * 100),
							currency
						)}
					</p>
				</div>

				<button
					type="button"
					className={cta}
					onClick={() => {
						if (syncOn) {
							advanceDonationForm(total, monthly);
						} else {
							scrollToDonationForm();
						}
					}}
				>
					{values.ctaLabel || defaults.ctaLabel}
				</button>
			</section>
		);
	};
};
