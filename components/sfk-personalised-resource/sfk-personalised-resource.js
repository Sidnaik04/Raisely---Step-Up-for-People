(RaiselyComponents, React) => {
	const { useRef, useState } = React;
	const { css } = RaiselyComponents;
	const { get } = RaiselyComponents.Common;

	const ink = '#1a2b32';
	const ocean = '#0a5f6b';
	const oceanDeep = '#074852';
	const share = '#f0c93a';

	const styles = {
		card: css`
			box-sizing: border-box;
			width: 100%;
			height: 100%;
			padding: 1.5rem 1.35rem 1.5rem;
			border-radius: 22px;
			color: #fff;
			display: flex;
			flex-direction: column;
			background:
				radial-gradient(
					circle at top left,
					rgba(255, 255, 255, 0.16),
					transparent 45%
				),
				linear-gradient(165deg, ${ocean} 0%, ${oceanDeep} 100%);
		`,
		title: css`
			margin: 0 0 0.65rem;
			text-align: center;
			font-size: 1.45rem;
			line-height: 1.2;
			font-weight: 800;
			letter-spacing: -0.02em;
			color: #fff;
		`,
		intro: css`
			margin: 0 0 1.25rem;
			text-align: center;
			color: rgba(255, 255, 255, 0.9);
			line-height: 1.55;
			font-size: 0.95rem;
		`,
		canvasWrap: css`
			position: relative;
			width: 100%;
			max-width: 360px;
			margin: 0 auto;
			border-radius: 16px;
			overflow: hidden;
			box-shadow: 0 14px 30px rgba(0, 0, 0, 0.22);
			background: #123;
		`,
		bg: css`
			display: block;
			width: 100%;
			height: auto;
			aspect-ratio: 4 / 5;
			object-fit: cover;
		`,
		overlay: css`
			position: absolute;
			inset: 0;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			padding: 1.15rem 1rem 1.25rem;
			background: linear-gradient(
				180deg,
				transparent 35%,
				rgba(7, 72, 82, 0.88) 100%
			);
			text-align: center;
			color: #fff;
		`,
		name: css`
			margin: 0 0 0.35rem;
			font-size: 1.2rem;
			font-weight: 800;
			letter-spacing: -0.02em;
			line-height: 1.2;
			word-break: break-word;
		`,
		nightsLine: css`
			margin: 0;
			font-size: 0.95rem;
			line-height: 1.4;
			font-weight: 600;
			strong {
				display: block;
				margin-top: 0.15rem;
				font-size: 1.55rem;
				font-weight: 800;
				color: ${share};
			}
		`,
		badge: css`
			position: absolute;
			top: 0.85rem;
			right: 0.85rem;
			min-width: 4.25rem;
			padding: 0.45rem 0.55rem;
			border-radius: 14px;
			background: rgba(255, 255, 255, 0.95);
			color: ${ink};
			font-weight: 800;
			font-size: 0.78rem;
			line-height: 1.2;
			text-align: center;
			box-shadow: 0 6px 14px rgba(0, 0, 0, 0.18);
			span {
				display: block;
				font-size: 1.15rem;
				color: ${oceanDeep};
			}
		`,
		actions: css`
			margin-top: 1.25rem;
			text-align: center;
		`,
		btn: css`
			appearance: none;
			border: 0;
			font: inherit;
			font-weight: 700;
			cursor: pointer;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			padding: 0.7rem 1.5rem;
			border-radius: 999px;
			min-width: 10.5rem;
			background: #fff;
			color: ${ink};
			box-shadow: 0 8px 18px rgba(0, 0, 0, 0.16);
			transition: transform 0.2s ease, filter 0.2s ease;
			&:hover:not(:disabled) {
				transform: translateY(-1px);
				filter: brightness(0.98);
			}
			&:disabled {
				opacity: 0.7;
				cursor: wait;
			}
		`,
		error: css`
			margin: 0.75rem 0 0;
			text-align: center;
			font-size: 0.85rem;
			color: #ffd0d0;
		`,
	};

	const toDollars = (cents) => Math.round((Number(cents) || 0) / 100);

	const getPreviewRaised = () => {
		if (typeof window === 'undefined') return null;
		const params = new URLSearchParams(window.location.search);
		const flag = (params.get('sfk_preview') || '').toLowerCase();
		if (flag !== 'true' && flag !== '1' && flag !== 'yes') return null;
		const v = params.get('raised') || params.get('d_amount');
		return v != null && v !== '' ? Number(v) : null;
	};

	const loadHtml2Canvas = () =>
		new Promise((resolve, reject) => {
			if (typeof window === 'undefined') {
				reject(new Error('No window'));
				return;
			}
			if (window.html2canvas) {
				resolve(window.html2canvas);
				return;
			}
			const existing = document.querySelector('script[data-sfk-html2canvas]');
			if (existing) {
				existing.addEventListener('load', () =>
					resolve(window.html2canvas)
				);
				existing.addEventListener('error', reject);
				return;
			}
			const script = document.createElement('script');
			script.src =
				'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
			script.async = true;
			script.dataset.sfkHtml2canvas = '1';
			script.onload = () => resolve(window.html2canvas);
			script.onerror = () =>
				reject(new Error('Failed to load html2canvas'));
			document.head.appendChild(script);
		});

	return (props) => {
		const values = props.getValues() || {};
		const captureRef = useRef(null);
		const [busy, setBusy] = useState(false);
		const [error, setError] = useState('');

		const global = props.global || {};
		const profile =
			get(global, 'current.profile') ||
			get(global, 'user.profile') ||
			{};
		const user = get(global, 'user') || {};

		const nightCost = Number(values.nightCost) || 190;
		const previewRaised = getPreviewRaised();
		const raised =
			previewRaised != null && Number.isFinite(previewRaised)
				? previewRaised
				: toDollars(get(profile, 'total'));
		const nights = nightCost > 0 ? Math.round(raised / nightCost) : 0;
		const nightsLabel = nights === 1 ? 'Night' : 'Nights';

		const firstName =
			get(user, 'firstName') ||
			get(profile, 'user.firstName') ||
			(get(profile, 'name') || '').split(' ')[0] ||
			'Swimmer';
		const lastName =
			get(user, 'lastName') || get(profile, 'user.lastName') || '';
		const fullName = `${firstName}${lastName ? ` ${lastName}` : ''}`.trim();

		const bgUrl =
			values.backgroundUrl ||
			'https://placehold.co/720x900/0a5f6b/e6f4f6?text=Swim+for+Kids';

		const download = async () => {
			setError('');
			setBusy(true);
			try {
				const html2canvas = await loadHtml2Canvas();
				const node = captureRef.current;
				if (!node) throw new Error('Missing capture node');
				const canvas = await html2canvas(node, {
					scale: 2,
					useCORS: true,
					allowTaint: false,
					logging: false,
					backgroundColor: '#074852',
				});
				const a = document.createElement('a');
				a.download = `${firstName || 'swim'}-nights.jpg`;
				a.href = canvas.toDataURL('image/jpeg', 0.95);
				a.click();
			} catch (err) {
				console.error(err);
				setError(
					'Unable to download your personalised resource. Please try again.'
				);
			} finally {
				setBusy(false);
			}
		};

		return (
			<section className={styles.card}>
				<h2 className={styles.title}>
					{values.heading || 'My Personalised Resource'}
				</h2>
				<p className={styles.intro}>
					{values.intro ||
						'Download and share your personalised nights graphic to ask friends for support!'}
				</p>

				<div className={styles.canvasWrap} ref={captureRef}>
					<img
						className={styles.bg}
						src={bgUrl}
						alt=""
						crossOrigin="anonymous"
					/>
					<div className={styles.badge}>
						<span>
							{nights} {nightsLabel}
						</span>
						sponsored
					</div>
					<div className={styles.overlay}>
						<p className={styles.name}>{fullName}</p>
						<p className={styles.nightsLine}>
							Has sponsored
							<strong>
								{nights} {nightsLabel}
							</strong>
							for families with sick kids.
						</p>
					</div>
				</div>

				<div className={styles.actions}>
					<button
						type="button"
						className={styles.btn}
						onClick={download}
						disabled={busy}
					>
						{busy
							? 'Preparing…'
							: values.downloadLabel || 'Download'}
					</button>
					{error ? <p className={styles.error}>{error}</p> : null}
				</div>
			</section>
		);
	};
};
