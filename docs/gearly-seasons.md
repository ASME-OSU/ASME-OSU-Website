# Gearly seasonal greetings

The closed launcher uses the two-hands artwork in assets/gearly/seasonal. The chat panel keeps its existing artwork. The normal wave remains available outside seasonal windows.

- Welcome, finals, commencement weekend and January 1 keep their outfit throughout the occasion.
- Summer and winter show the outfit for nine seconds on the first eligible visit each Columbus day, then on mouse hover and keyboard focus.
- The greeting lasts six seconds. Winter snowfall lasts ten seconds on the homepage if the greeting starts there. Escape or opening the guide dismisses it. Reduced motion disables snowfall and fades.
- The browser stores only the Columbus date in asme-gearly-last-greeting. Clearing or blocking local storage can repeat the greeting on a later page. There are no cross-device identifiers.

The controller checks the public calendar on load and at a change of day. The first day of classes starts seven days of Welcome. A Sunday commencement includes the preceding Friday and Saturday. Calendar entries take priority over fallback dates. Review the rules in assets/gearly/gearly-season.js when the academic calendar changes. A missing outfit leaves the original launcher available.

After a reviewed release, update the Gearly stylesheet and script references in the WordPress footer from Gearly Embed.html. Keep the seasonal script before the bootstrap. Removing the seasonal script restores the default launcher. No page editor changes are needed.
