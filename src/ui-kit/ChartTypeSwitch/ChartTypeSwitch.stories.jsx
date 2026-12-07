import { ChartTypeSwitch } from './index.jsx';

export default { title: 'ChartTypeSwitch', component: ChartTypeSwitch };
export const Default = () => <ChartTypeSwitch value="bar" onChange={() => {}} options={[{ id: 'bar', label: 'Bar' }, { id: 'scatter', label: 'Scatter' }]} />;
export const Disabled = () => <ChartTypeSwitch value="bar" onChange={() => {}} options={[{ id: 'bar', label: 'Bar' }, { id: 'scatter', label: 'Scatter', reason: 'Scatter needs a time measure' }]} />;
