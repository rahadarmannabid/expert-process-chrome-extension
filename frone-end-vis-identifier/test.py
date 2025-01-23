import re

html_string = """
<p>A bar chart is a graphical representation of data using rectangular bars where the length of each bar is proportional to the value it represents. The components of a bar chart include the title, axes, bars, and legends, each playing a crucial role in conveying information clearly and effectively.</p>

<p><mark style="background-color: yellow;">The title</mark> of the bar chart provides a concise description of what the data in the chart represents. For example, if the chart displays the sales data of different products, the title might be "Annual Sales of Products". This helps viewers immediately understand the purpose of the data visualization.</p>

<p><mark style="background-color: lightgreen;">The axes</mark> of the bar chart serve as a reference frame for viewers. Typically, a bar chart has two axes: the x-axis and the y-axis. The x-axis often displays categories being compared, such as different products or time periods, while the y-axis shows the values corresponding to each category, such as sales figures or quantities. For instance, if the chart is about sales, the x-axis might list product names, and the y-axis might show sales amounts in dollars.</p>

<p><mark style="background-color: lightblue;">The bars</mark> in the bar chart are the central feature and visually represent the data. Each bar's height (or length, in a horizontal bar chart) correlates with the data value it represents, allowing for quick visual comparison between different categories. In a sales chart, each bar would represent the sales of a specific product, with taller bars indicating higher sales.</p>

<p><mark style="background-color: pink;">The legend</mark> in a bar chart explains what different colors or patterns within the chart signify, which is especially useful when the chart includes multiple data sets side by side or stacked. For example, if a bar chart uses different colors to represent different regions' sales, the legend would list each color along with the region it represents, aiding in distinguishing and interpreting the data accurately.</p>

<p>Understanding these components helps viewers to interpret the data presented in the bar chart correctly, making it a powerful tool for visual communication in various fields such as business, science, and education.</p>
"""

# Remove all HTML tags using a regular expression
clean_text = re.sub(r'<.*?>', '', html_string)

print(clean_text)
