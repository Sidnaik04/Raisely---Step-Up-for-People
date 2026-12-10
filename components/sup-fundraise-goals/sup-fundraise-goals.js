(RaiselyComponents, React) => {
  const { css } = RaiselyComponents;
  const { Button } = RaiselyComponents.Atoms;

  const CARD_COLOR = "#ffd99d";
  const TEXT_DARK = "#070b2c";

  // Turns a currency code (e.g. "AUD") into its symbol (e.g. "$")
  const getCurrencySymbol = (currency) => {
    try {
      const part = new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: currency || "AUD",
      })
        .formatToParts(0)
        .find((p) => p.type === "currency");
      return part ? part.value : "$";
    } catch (e) {
      return "$";
    }
  };

  const config = {
    heading: "How much will you raise?",
    subheading: "Choose a fundraising goal that you feel comfortable with",
    signupUrl: "/signup",
    // Query parameter the signup form reads to preselect the fundraising goal
    // (activity goal cards use "exerciseGoal"). Change here if it doesn't preselect.
    goalParam: "goal",
    ctaLabel: "Take the Challenge",
    goals: [
      {
        amount: 150,
        title: "Getting Started",
        text: "A great first goal. Ask friends and family to sponsor your challenge.",
      },
      {
        amount: 300,
        title: "Stepping Up",
        text: "Push further by sharing your page with colleagues and your wider network.",
      },
      {
        amount: 500,
        title: "Going the Distance",
        text: "Go all in and make an even bigger difference for people in need.",
      },
    ],
  };

  const styles = {
    wrapper: css`
      text-align: center;
    `,
    heading: css`
      margin-bottom: 10px;
    `,
    subheading: css`
      font-weight: 700;
      margin-bottom: 40px;

      @media (max-width: 1024px) {
        margin-bottom: 30px;
      }

      @media (max-width: 767px) {
        margin-bottom: 20px;
      }
    `,
    grid: css`
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 35px;

      @media (max-width: 1024px) {
        gap: 20px;
      }

      @media (max-width: 767px) {
        grid-template-columns: 1fr;
        gap: 15px;
      }
    `,
    card: css`
      background: ${CARD_COLOR};
      color: ${TEXT_DARK};
      border-radius: 8px;
      padding: 40px 30px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-decoration: none;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(7, 11, 44, 0.08);
      transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;

      /* keep the dark text colour even though the card is a link */
      &,
      &:hover,
      &:focus-visible,
      & * {
        color: ${TEXT_DARK};
      }

      &:hover,
      &:focus-visible {
        text-decoration: none;
        transform: translateY(-4px);
        box-shadow: 0 10px 24px rgba(7, 11, 44, 0.14);
      }

      @media (max-width: 767px) {
        padding: 30px 25px;
      }
    `,
    amount: css`
      font-size: 64px;
      font-weight: 800;
      line-height: 1;
      margin: 0 0 15px;

      @media (max-width: 767px) {
        font-size: 48px;
      }
    `,
    symbol: css`
      font-size: 0.5em;
      vertical-align: top;
      margin-right: 2px;
    `,
    title: css`
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 10px;
    `,
    text: css`
      margin: 0;
      line-height: 1.5;
    `,
    cta: css`
      margin-top: 45px;

      @media (max-width: 1024px) {
        margin-top: 40px;
      }

      @media (max-width: 767px) {
        margin-top: 20px;
      }
    `,
  };

  return () => {
    const { campaign } = useRaisely();
    const currencySymbol = getCurrencySymbol(campaign && campaign.currency);

    return (
      <div className={styles.wrapper}>
        <h3 className={styles.heading}>{config.heading}</h3>
        <p className={styles.subheading}>{config.subheading}</p>

        <div className={styles.grid}>
          {config.goals.map((goal) => (
            <a
              key={goal.amount}
              href={`${config.signupUrl}?${config.goalParam}=${goal.amount}`}
              className={styles.card}
            >
              <p className={styles.amount}>
                <span className={styles.symbol}>{currencySymbol}</span>
                {goal.amount}
              </p>
              <h4 className={styles.title}>{goal.title}</h4>
              <p className={styles.text}>{goal.text}</p>
            </a>
          ))}
        </div>

        <div className={styles.cta}>
          <Button theme="cta" href={config.signupUrl}>
            {config.ctaLabel}
          </Button>
        </div>
      </div>
    );
  };
};
