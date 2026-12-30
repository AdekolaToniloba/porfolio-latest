import { Crossing } from './crossing';
import { PayDemo } from './pay-demo';

export function Details() {
  return (
    <section className="details paper">
      <Crossing index={5} />
      <div className="wrap two">
        <div>
          <h2>What happens when the network drops?</h2>
          <p>
            Lunch is on you. You tap Send, then the signal drops. Do you tap again? That moment of doubt is
            the part I like to design.
          </p>
          <p>
            Set the network to Slow and send the lunch money. Then try None. Watch when it’s safe to tap
            again.
          </p>
        </div>
        <PayDemo />
      </div>
    </section>
  );
}
