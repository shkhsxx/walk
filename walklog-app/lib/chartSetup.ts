import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

// 앱 전체에서 한 번만 등록하면 되므로, 이 모듈을 import하는 것만으로 등록이 끝난다.
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default ChartJS;
