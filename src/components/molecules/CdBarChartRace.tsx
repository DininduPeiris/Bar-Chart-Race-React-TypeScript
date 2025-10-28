import * as d3 from "d3";
import { FC, useEffect, useRef } from "react";
import {
  BarChartRaceItemDto,
  CategoryDto,
} from "../../types/interfaces/bar-chart-race-dto";

interface BarChartRaceProps {
  data: BarChartRaceItemDto[];
  imgUrls: Record<string, string>;
}

const CdBarChartRace: FC<BarChartRaceProps> = ({ data, imgUrls }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  let yearIndex = 0;

  useEffect(() => {
    if (!data.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous SVG contents

    const width = 800;
    const height = 500;
    const margin = { top: 40, right: 150, bottom: 40, left: 100 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    svg.attr("width", width).attr("height", height);

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().range([0, chartWidth]);
    const y = d3.scaleBand().range([0, chartHeight]).padding(0.3);
    const color = d3.scaleOrdinal(d3.schemeCategory10);
    const categoryColors = new Map<string, string>();

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${chartHeight})`);
    const yAxis = g.append("g");

    const yearText = svg
      .append("text")
      .attr("class", "year-text")
      .attr("x", width - 100)
      .attr("y", height - 20)
      .style("font-size", "20px")
      .style("font-weight", "bold");

    const update = () => {
      const yearData = data[yearIndex];
      yearData.categories.sort((a, b) => b.value - a.value);

      x.domain([0, d3.max(yearData.categories, (d) => d.value) ?? 0]);
      y.domain(yearData.categories.map((d) => d.name));

      xAxis.transition().duration(2000).call(d3.axisBottom(x));
      yAxis.transition().duration(2000).call(d3.axisLeft(y));

      yearData.categories.forEach((d) => {
        if (!categoryColors.has(d.name)) {
          categoryColors.set(d.name, color(d.name));
        }
      });

      const bars = g
        .selectAll(".bar")
        .data(
          yearData.categories as CategoryDto[],
          (d) => (d as CategoryDto).name
        );

      bars
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("y", (d) => y(d.name) ?? 0)
        .attr("height", y.bandwidth())
        .attr("x", 0)
        .attr("width", 0)
        .merge(
          bars as unknown as d3.Selection<
            SVGRectElement,
            CategoryDto,
            SVGGElement,
            unknown
          >
        )
        .transition()
        .duration(2000)
        .attr("y", (d) => y(d.name) ?? 0)
        .attr("width", (d) => x(d.value))
        .style("fill", (d) => categoryColors.get(d.name) || "grey");

      const barEndImages = g
        .selectAll<SVGImageElement, CategoryDto>(".bar-end-image")
        .data(yearData.categories, (d) => d.name);

      barEndImages
        .enter()
        .append("image")
        .attr("class", "bar-end-image")
        .attr("width", 20)
        .attr("height", y.bandwidth())
        .merge(barEndImages)
        .transition()
        .duration(2000)
        .attr("x", (d) => x(d.value) + 5)
        .attr("y", (d) => y(d.name) ?? 0)
        .attr("href", (d) => imgUrls[d.name] || "");

      const labels = g
        .selectAll(".label")
        .data(
          yearData.categories as CategoryDto[],
          (d) => (d as CategoryDto).name
        );

      labels
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", 0) // Initial x position
        .attr("y", (d) => (y(d.name) ?? 0) + y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .merge(
          labels as unknown as d3.Selection<
            SVGTextElement,
            CategoryDto,
            SVGGElement,
            unknown
          >
        )
        .transition()
        .duration(2000)
        .attr("x", (d) => x(d.value) + 35) // Position next to bars
        .attr("y", (d) => (y(d.name) ?? 0) + y.bandwidth() / 2)
        .text((d) => d.value) // Ensure text appears immediately
        .tween("text", function (d) {
          const that = d3.select(this);
          const i = d3.interpolateNumber(parseFloat(that.text()) || 0, d.value);
          return function (t) {
            that.text(Math.round(i(t)));
          };
        });

      barEndImages.exit().remove();
      bars.exit().remove();
      labels.exit().remove();

      yearText.text(yearData.year);
    };

    function startRace() {
      if (intervalRef.current) clearInterval(intervalRef.current);

      intervalRef.current = setInterval(() => {
        update();
        yearIndex = (yearIndex + 1) % data.length;
      }, 2000);
    }

    startRace();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [data, imgUrls]);

  return (
    <div className="p-4">
      <h1 className="text-center text-xl font-bold">
        Top 10 Highest Salary Paying Countries ($)
      </h1>
      <h2 className="text-center text-lg font-bold">
        2000 - 2023 (Data from ChatGPT)
      </h2>
      <div className="flex justify-center items-center w-full">
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
};

export default CdBarChartRace;
