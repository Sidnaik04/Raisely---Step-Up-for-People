(RaiselyComponents, React) => {
  const { css } = RaiselyComponents;
  const { Button } = RaiselyComponents.Atoms;

  // Fallbacks used when a field is left empty in the page editor.
  const defaults = {
    heading: "Get your People's T-shirt!",
    intro:
      "We've got some amazing rewards up for grabs as you fundraise to support people in need in our community!",
    rewardAmount: "99",
    rewardText:
      "Raise {amount} and we'll send you a FREE People's T-shirt and welcome pack, so you can step up in style!",
    outro:
      "Every dollar you raise helps provide vital support to those who need it most. So get fundraising, earn your rewards and step up with purpose!",
    buttonLabel: "Take the Challenge",
    buttonLink: "/signup",
  };

  const CURRENCY_SYMBOL = "$";
  const BUTTON_THEME = "cta";

  const styles = {
    wrapper: css`
      text-align: center;
      max-width: 520px;
      margin: 0 auto;
    `,
    heading: css`
      font-size: 54px;
      margin-bottom: 30px;

      @media (max-width: 767px) {
        margin-bottom: 20px;
      }
    `,
    text: css`
      line-height: 1.5;
      margin: 0 0 15px;
    `,
    bold: css`
      font-weight: 700;
    `,
    buttonWrap: css`
      margin-top: 35px;

      @media (max-width: 767px) {
        margin-top: 25px;
      }
    `,
  };

  return (props) => {
    const values = props.getValues() || {};
    const field = (key) => values[key] || defaults[key];

    const rawAmount = String(field("rewardAmount")).replace(/^\$/, "").trim();
    const amount = `${CURRENCY_SYMBOL}${rawAmount}`;
    const rewardText = field("rewardText").replace(/\{amount\}/g, amount);

    return (
      <div className={styles.wrapper}>
        <h3 className={styles.heading}>{field("heading")}</h3>
        <p className={styles.text}>{field("intro")}</p>
        <p className={`${styles.text} ${styles.bold}`}>{rewardText}</p>
        <p className={styles.text}>{field("outro")}</p>
        <div className={styles.buttonWrap}>
          <Button theme={BUTTON_THEME} href={field("buttonLink")}>
            {field("buttonLabel")}
          </Button>
        </div>
      </div>
    );
  };
};
