from typing import Any
from pydantic import BaseModel
from fastapi import FastAPI

app = FastAPI()

curriculumData = [
    {
        "name": "Extrema and Minima",
        "description": "Understanding how to identify maximum and minimum values in data visualization.",
        "explanation": {
            "title": "Analyzing Extrema on Grouped Bar Chart",
            "content": "In data visualization, extrema refer to the highest and lowest values in a dataset. "
            + "Identifying extrema is crucial because it helps highlight the most significant variations in the data. "
            + "For example, in the GDP growth chart, the maximum value for GDP is 3.1 in 2017 Q2, while the minimum is 1.2 in 2017 Q1. "
            + "Such insights can help analysts determine periods of strong or weak economic growth. By analyzing these values, we can "
            + "understand which sectors contributed most to the economy's rise or decline. Extrema detection is a key technique in "
            + "various fields, including finance, engineering, and scientific research.",
        },
    },
    {
        "name": "Marks and Encoding",
        "description": "Learning how different marks and encodings represent data visually.",
        "explanation": {
            "title": "Understanding Marks and Encoding",
            "content": "Marks and encodings are fundamental in data visualization. Marks include graphical elements such as bars, points, "
            + "and lines, while encodings involve properties like color, size, and position to represent data. For instance, in "
            + "a bar chart, the height of the bars encodes numerical values, while colors might distinguish different categories. "
            + "Effective use of encoding enhances clarity and helps the audience quickly interpret complex datasets. Misuse, "
            + "however, can lead to misinterpretation or confusion. Understanding how marks and encoding work is essential for "
            + "creating impactful visualizations.",
        },
    },
    {
        "name": "Trend Analysis",
        "description": "Examining patterns and trends in data visualizations.",
        "explanation": {
            "title": "Identifying Trends in Time-Series Data",
            "content": "Trend analysis is the process of identifying patterns in data over time. By analyzing trends, we can predict future "
            + "developments and make data-driven decisions. For example, a steady increase in GDP over multiple quarters may indicate "
            + "economic stability, while sharp fluctuations could signal economic uncertainty. Techniques like moving averages and "
            + "regression analysis are often used to smooth trends and highlight underlying patterns. Understanding trends is "
            + "critical in fields like finance, economics, and business strategy.",
        },
    },
    {
        "name": "Axis and Variables",
        "description": "Understanding how axes and variables define the structure of a chart.",
        "explanation": {
            "title": "Interpreting Axes and Data Variables",
            "content": "Axes define the structure of a chart and determine how data is displayed. The x-axis typically represents categories "
            + "or time, while the y-axis represents numerical values. Understanding the relationship between axes and variables is "
            + "critical for accurately reading charts. In a time-series graph, for example, the x-axis shows time progression, and "
            + "the y-axis displays measured values. Choosing the right axes and scaling methods can significantly impact how "
            + "audiences perceive the data, especially when dealing with logarithmic or percentage-based scales.",
        },
    },
    {
        "name": "Correlation and Causation",
        "description": "Exploring relationships between different data points in a dataset.",
        "explanation": {
            "title": "Distinguishing Correlation from Causation",
            "content": "Correlation measures the relationship between two variables, but it does not imply causation. For example, ice cream "
            + "sales and drowning incidents may both rise during summer, but one does not cause the other. Understanding the "
            + "difference is crucial in data analysis. A high correlation coefficient might suggest a strong relationship between "
            + "variables, but further analysis is needed to determine if one variable influences the other. In statistics and "
            + "machine learning, causal inference techniques help distinguish true cause-and-effect relationships.",
        },
    },
    {
        "name": "Deception in Data Visualization",
        "description": "Recognizing misleading visual representations of data.",
        "explanation": {
            "title": "Avoiding Misleading Graphs",
            "content": "Data visualizations can be manipulated to mislead audiences. Common deceptive tactics include truncated axes, "
            + "distorted proportions, and selective data omission. For example, a bar chart with a y-axis starting at a high value "
            + "rather than zero can exaggerate small differences. Pie charts with unequal segment sizes can misrepresent proportions. "
            + "By being aware of these techniques, analysts and consumers of data can critically evaluate visualizations and "
            + "separate fact from manipulation.",
        },
    },
]


class GraphRequest(BaseModel):
    type: str
    data: Any


@app.get("/")
def root():
    return "connected"


@app.post("/api/analyze-graph")
def analyze_graph(request: GraphRequest):
    with open("data.html", "w") as file:
        file.write(request.data)

    if request.type == "test":

        # Replace request.data with the actual processed svg
        return {
            "status": True,
            "updatedSvg": f"<div><div>this is the updated svg from the backend</div>{request.data}</div>",
            "curriculum": curriculumData,
        }

    return {"error": "Invalid data type or missing content"}
