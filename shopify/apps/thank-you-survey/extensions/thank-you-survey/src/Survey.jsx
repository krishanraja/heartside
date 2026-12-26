import '@shopify/ui-extensions/preact';
import {render} from 'preact';
import {useState} from 'preact/hooks';
import {ANSWERS, ANSWERED, addressFrom, send} from './survey.js';

export default async () => {
  const address = addressFrom(shopify.settings.value);
  // A buyer who answered and comes back to this page is not asked twice.
  if (!address || await shopify.storage.read(ANSWERED)) return;
  render(<Survey address={address} />, document.body);
};

/** @param {{address: string}} props */
function Survey({address}) {
  const [state, setState] = useState('asking');
  const t = shopify.i18n.translate;

  /** @param {string} answer */
  async function choose(answer) {
    if (state === 'sending') return;
    setState('sending');
    const sent = await send(answer, {address, token: () => shopify.sessionToken.get(), fetch});
    setState(sent ? 'done' : 'failed');
    if (sent) await shopify.storage.write(ANSWERED, true);
  }

  if (state === 'done') return <s-text>{t('thanks')}</s-text>;
  return (
    <s-stack direction="block" gap="base">
      <s-heading>{t('question')}</s-heading>
      <s-grid gridTemplateColumns="1fr 1fr" gap="small-200">
        {ANSWERS.map((answer) => (
          <s-button key={answer} variant="secondary" inlineSize="fill" disabled={state === 'sending'} onClick={() => choose(answer)}>
            {t(`answer_${answer}`)}
          </s-button>
        ))}
      </s-grid>
      {state === 'failed' ? <s-text>{t('failed')}</s-text> : null}
    </s-stack>
  );
}
