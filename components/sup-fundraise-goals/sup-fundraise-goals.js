(RaiselyComponents, React) => {
  const { css } = RaiselyComponents;

  const CARD_COLOR = "#ffd99d";
  const TEXT_DARK = "#070b2c";

  const config = {
    heading: "How much will you raise?",
    subheading: "Choose a fundraising goal that you feel comfortable with",
    currencySymbol: "$",
    goals: [
      {
        amount: 35,
        title: "Getting Started",
        text: "A great first step. Ask a few friends and family to sponsor your challenge.",
      },
      {
        amount: 45,
        title: "Stepping Up",
        text: "Push a little further and share your page with your wider network.",
      },
      {
        amount: 55,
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
      box-shadow: 0 4px 14px rgba(7, 11, 44, 0.08);
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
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
  };

  return (props) => {
    return (
      <div className={styles.wrapper}>
        <h3 className={styles.heading}>{config.heading}</h3>
        <p className={styles.subheading}>{config.subheading}</p>

        <div className={styles.grid}>
          {config.goals.map((goal) => (
            <div key={goal.amount} className={styles.card}>
              <p className={styles.amount}>
                <span className={styles.symbol}>{config.currencySymbol}</span>
                {goal.amount}
              </p>
              <h4 className={styles.title}>{goal.title}</h4>
              <p className={styles.text}>{goal.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };
};
