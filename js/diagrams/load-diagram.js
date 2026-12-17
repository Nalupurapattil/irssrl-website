/**
 * @file Diagram: a truck crosses the road and the fibre-optic cable below shows
 * the strain under each axle.
 *
 * The strain curve is an illustration of the principle, not measured data.
 */

import { select, selectAll } from "../utils/dom.js";
import { createLabel, DIAGRAM_BLUE } from "../utils/svg.js";

const VIEW_WIDTH = 640;

/** Vertical positions in the drawing. */
const ROAD_SURFACE_Y = 138;
const FIBRE_Y = 162;
const WHEEL_Y = 126;
const TRACE_BASELINE_Y = 266;

/** Axles, measured from the rear one. The front axle carries less weight. */
const AXLES = [
  { x: 0, load: 1 },
  { x: 26, load: 1 },
  { x: 52, load: 1 },
  { x: 150, load: 1 },
  { x: 190, load: 0.7 },
];

const TRUCK_SPEED = 105; // Drawing units per second.
const TRUCK_LENGTH = 236;
const PAUSE_DISTANCE = 60; // Empty road between two trucks.
const START_OFFSET = 430; // Puts the truck in view on the first frame.

const SENSOR_COUNT = 13;
const FIRST_SENSOR_X = 32;
const SENSOR_SPACING = 48;
const SENSOR_RADIUS = 3.4;

/** Strain above which a sensor lights up blue. */
const SENSOR_THRESHOLD = 0.3;

const STRAIN_SPREAD = 15; // How widely one axle's strain spreads along the road.
const TRACE_HEIGHT = 26; // Height of the curve under a full axle load.
const TRACE_STEP = 5; // Distance between points on the curve.

/** Road layers, from the surface down. */
const ROAD_BANDS = [
  { top: 138, bottom: 148, color: "#0d0e10" },
  { top: 148, bottom: 176, color: "#33363b" },
  { top: 176, bottom: 202, color: "#282b2f" },
  { top: 202, bottom: 226, color: "#202326" },
];

/** @returns {string} Side view of the truck, with its rear axle at x = 0. */
function drawTruck() {
  const wheels = AXLES.map(
    ({ x }) => `
      <circle cx="${x}" cy="${WHEEL_Y}" r="12" fill="#0b0c0d" stroke="#8b9096" stroke-width="2"/>
      <circle cx="${x}" cy="${WHEEL_Y}" r="4" fill="#c6c9cd"/>`,
  );
  return `
    <g class="truck">
      <path d="M-18 62a6 6 0 0 1 6-6H126a6 6 0 0 1 6 6V118H-18Z" fill="#eceef0"/>
      <path d="M-18 104H132V118H-18Z" fill="#b9bdc2"/>
      <path d="M140 72a6 6 0 0 1 6-6H184c6 0 9 3 11 8l8 22a8 8 0 0 1 1 4V122H140Z" fill="${DIAGRAM_BLUE}"/>
      <path d="M170 74H184c3 0 4 1 5 4l7 18H170Z" fill="#17181b"/>
      <path d="M-14 118H200V125H-14Z" fill="#5a5e64"/>
      ${wheels.join("")}
    </g>`;
}

/**
 * Calculates the strain at one point: the sum of a bell curve under each axle.
 *
 * @param {number} x - Position along the road.
 * @param {number} truckX - Position of the rear axle.
 * @returns {number} About 1 directly under a full axle.
 */
function getStrain(x, truckX) {
  return AXLES.reduce((total, axle) => {
    const distance = (x - truckX - axle.x) / STRAIN_SPREAD;
    return total + axle.load * Math.exp(-(distance ** 2));
  }, 0);
}

/**
 * Creates the diagram.
 *
 * @param {SVGSVGElement} svg - Empty element to draw into.
 * @returns {(seconds: number) => void} Draws the diagram at a moment in time.
 */
export function createLoadDiagram(svg) {
  const sensorPositions = Array.from(
    { length: SENSOR_COUNT },
    (_, index) => FIRST_SENSOR_X + index * SENSOR_SPACING,
  );
  const bands = ROAD_BANDS.map(
    ({ top, bottom, color }) =>
      `<path d="M0 ${top}H${VIEW_WIDTH}V${bottom}H0Z" fill="${color}"/>`,
  );
  const pressureCones = AXLES.map(
    () => '<path d="M-9 0H9L34 78H-34Z" fill="url(#pressure-fade)"/>',
  );
  const sensorDots = sensorPositions.map(
    (x) => `<circle class="sensor" cx="${x}" cy="${FIBRE_Y}" r="4" fill="#fff"/>`,
  );

  svg.innerHTML = `
    <defs>
      <linearGradient id="pressure-fade" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="${DIAGRAM_BLUE}" stop-opacity=".85"/>
        <stop offset="1" stop-color="${DIAGRAM_BLUE}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${bands.join("")}
    <g class="pressure-cones">${pressureCones.join("")}</g>
    <path d="M0 ${FIBRE_Y}H${VIEW_WIDTH}" stroke="#fff" stroke-width="1.6"/>
    ${sensorDots.join("")}
    ${drawTruck()}
    <path class="strain-curve" fill="none" stroke="${DIAGRAM_BLUE}" stroke-width="2.6" stroke-linejoin="round"/>
    ${createLabel({ x: 16, y: 290, en: "Strain along the fibre", it: "Deformazione lungo la fibra" })}`;

  const truck = select(".truck", svg);
  const cones = selectAll(".pressure-cones path", svg);
  const sensors = selectAll(".sensor", svg);
  const curve = select(".strain-curve", svg);

  return (seconds) => {
    const routeLength = VIEW_WIDTH + TRUCK_LENGTH + PAUSE_DISTANCE;
    const travelled = (seconds * TRUCK_SPEED + START_OFFSET) % routeLength;
    const truckX = travelled - TRUCK_LENGTH; // Starts hidden on the left.

    truck.setAttribute("transform", `translate(${truckX.toFixed(1)} 0)`);

    cones.forEach((cone, index) => {
      const coneX = (truckX + AXLES[index].x).toFixed(1);
      cone.setAttribute("transform", `translate(${coneX} ${ROAD_SURFACE_Y})`);
    });

    sensors.forEach((sensor, index) => {
      const strain = getStrain(sensorPositions[index], truckX);
      sensor.setAttribute("r", (SENSOR_RADIUS * (1 + strain)).toFixed(1));
      sensor.setAttribute("fill", strain > SENSOR_THRESHOLD ? DIAGRAM_BLUE : "#fff");
    });

    const curvePoints = [];
    for (let x = 0; x <= VIEW_WIDTH; x += TRACE_STEP) {
      const y = TRACE_BASELINE_Y - TRACE_HEIGHT * getStrain(x, truckX);
      curvePoints.push(`${x} ${y.toFixed(1)}`);
    }
    curve.setAttribute("d", `M${curvePoints.join("L")}`);
  };
}
