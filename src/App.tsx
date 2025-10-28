import { CdBarChartRace } from "./components/molecules";
import { countryFlagUrls } from "./data/country-flag-urls";
import { highestSalaryPayingCountries } from "./data/highest-salary-paying-countries";

function App() {
  return (
    <div>
      <CdBarChartRace
        data={highestSalaryPayingCountries}
        imgUrls={countryFlagUrls}
      />
    </div>
  );
}

export default App;
