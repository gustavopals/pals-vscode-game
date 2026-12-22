import { followSeason } from './bar';
import { answerCard } from './card';
import { hideAndSeek } from './hunt';
import { siegeStage } from './siege';
import { yearView } from './year';

/**
 * Os scripts da página: a faixa do alto que veste a estação e as quatro brincadeiras. Sem eles a
 * página é a mesma, com tudo escrito e desenhado: cada um só acrescenta o que se pode mexer.
 */
followSeason();
yearView();
answerCard();
siegeStage();
hideAndSeek();
