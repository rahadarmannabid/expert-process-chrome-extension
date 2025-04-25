import os
import json
import time
from typing import Any
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException
from fastapi import Request
from dotenv import load_dotenv
from communicate_gpt import (
    fetch_curriculum,
    generate_annotated_visualization,
)  # Import fetch_curriculum instead of get_response
from openai import OpenAI

# Load environment variables
load_dotenv()

# Get the OpenAI API key
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise HTTPException(
        status_code=500, detail="OPENAI_API_KEY environment variable not found"
    )

# Initialize OpenAI client
client = OpenAI(api_key=api_key)

# Initialize FastAPI app
app = FastAPI()


# Model for incoming graph requests
class GraphRequest(BaseModel):
    svgHTML: str


class Topic(BaseModel):
    name: str
    description: str
    explanation: dict[str, str]


# Model for SVG update requests
class SVGUpdateRequest(BaseModel):
    svgHTML: str
    topic: Topic


@app.get("/")
def root():
    return {"message": "connected"}


@app.post("/api/analyze-graph")
def analyze_graph(request: GraphRequest, skip_fetch: bool = False):
    """
    Handles incoming visualization data and generates a curriculum using OpenAI.
    """

    time.sleep(5)

    if skip_fetch:
        return {
            "status": True,
            "curriculum": [
                {
                    "name": "Chart Type: Line Chart (Structural Level)",
                    "description": "A line chart represents data points over a continuous range using lines to connect individual points, highlighting trends over time.",
                    "explanation": {
                        "title": "Understanding Line Charts",
                        "content": "Line charts are most effective for showing trends over time, such as annual changes or fluctuations. Each line represents a different category or group within the dataset, indicated by unique colors. For instance, this chart shows the percentage of national gun sales over the years. Understanding the baseline, axis labels, and what each line represents is key for interpretation.",
                    },
                },
                {
                    "name": "Axis Interpretation: Understanding Labels and Units (Descriptive Level)",
                    "description": "Analyzing numerical and categorical labels on axes helps identify data representation.",
                    "explanation": {
                        "title": "Examining the Axes of a Line Chart",
                        "content": "Axial labels provide context for the data visualized. In our chart, the x-axis represents years from 2000 to 2016, while the y-axis indicates the percentage of national gun sales, ranging from 1 to 4 percent. Interpreting these axes can reveal how gun sales have changed over time, highlighting increases or decreases accurately.",
                    },
                },
                {
                    "name": "Trends and Patterns: Identifying Fluctuations (Interpretative Level)",
                    "description": "Understanding trends and patterns in the data assists in grasping the flow and changes in values over time.",
                    "explanation": {
                        "title": "Identifying Trends in the Chart",
                        "content": "When analyzing this line chart, look for upward or downward trends and the overall direction of each line. For example, if one state shows a consistent increase in gun sales in recent years compared to others, this identifies a key trend that may require deeper exploration, such as external influencing factors or changes in legislation.",
                    },
                },
                {
                    "name": "Outliers and Anomalies: Investigating Data Points (Analytical Level)",
                    "description": "Recognizing outliers in data can provide critical insights into unique occurrences within a dataset.",
                    "explanation": {
                        "title": "Spotting Outliers in the Line Chart",
                        "content": "Anomalies may indicate significant deviations from trends. For instance, if Louisiana's line suddenly spikes or drops compared to the other states in a specific year, it prompts further investigation into what caused that anomaly, such as changes in policies or major events influencing gun sales.",
                    },
                },
                {
                    "name": "Contextual Analysis: Understanding Social and Political Implications (Contextual Level)",
                    "description": "Interpreting data within social and political frameworks provides depth to data analysis.",
                    "explanation": {
                        "title": "Exploring the Context Behind the Data",
                        "content": "This chart’s context involves understanding the social and legislative changes affecting gun sales by region. For example, exploring why Mississippi has significant changes in numbers can lead to important discussions surrounding gun laws or community attitudes. Understanding these dynamics adds valuable insights to the mere data reflected in the chart.",
                    },
                },
                {
                    "name": "Correlation Analysis: Comparing Multiple Data Points (Advanced Level)",
                    "description": "Understanding correlations illustrates relationships between two or more datasets.",
                    "explanation": {
                        "title": "Analyzing Correlations in the Chart",
                        "content": "In this line chart, comparing the trends of national gun sales across states (like Louisiana and Mississippi) allows analysts to explore potential relationships or differences between states regarding cultural attitudes towards gun ownership. Understanding such correlations assists in predicting future trends or informing policy decisions.",
                    },
                },
            ],
        }

    # Save incoming chart data
    try:
        with open("data.html", "w") as file:
            file.write(request.svgHTML)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error writing to file: {str(e)}")

    try:
        # Get the curriculum data with retries
        curriculum_data = fetch_curriculum(request.svgHTML)

        # Ensure curriculum_data is valid
        if not curriculum_data:
            raise ValueError("Failed to retrieve valid curriculum data after retries.")

        # print(curriculum_data)  # Debugging output
        # print(type(curriculum_data))  # Confirm type is a list

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error generating curriculum data: {str(e)}"
        )

    # Return curriculum data and updated SVG
    return {
        "status": True,
        "updatedSvg": f"<div><div>this is the updated svg from the backend</div>{request.svgHTML}</div>",
        "curriculum": curriculum_data,
    }


@app.post("/api/update-svg")
def update_svg(request: SVGUpdateRequest, skip_fetch: bool = False):
    """
    Generates an annotated SVG visualization based on the selected topic's name, description, and explanation.
    This API is called when the user clicks on the "Explanation" button.
    """
    time.sleep(5)

    if skip_fetch:
        return {
            "status": True,
            "updatedSvg": '<svg class="g-line-chart" width="945" height="220" data-expert-graph-id="319c8dfb-916b-4595-95f7-35699ef52b66">\n    <g transform="translate(0,20)">\n        <g class="x-grid">\n            <g class="tick" transform="translate(30,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2000</text>\n            </g>\n            <g class="tick" transform="translate(85.2225148261723,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2001</text>\n            </g>\n            <g class="tick" transform="translate(140.29414846429495,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2002</text>\n            </g>\n            <g class="tick" transform="translate(195.3657821024176,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2003</text>\n            </g>\n            <g class="tick" transform="translate(250.43741574054025,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2004</text>\n            </g>\n            <g class="tick" transform="translate(305.65993056671255,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2005</text>\n            </g>\n            <g class="tick" transform="translate(360.7315642048352,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2006</text>\n            </g>\n            <g class="tick" transform="translate(415.80319784295784,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2007</text>\n            </g>\n            <g class="tick" transform="translate(470.8748314810805,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2008</text>\n            </g>\n            <g class="tick" transform="translate(526.0973463072528,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2009</text>\n            </g>\n            <g class="tick" transform="translate(581.1689799453754,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2010</text>\n            </g>\n            <g class="tick" transform="translate(636.2406135834981,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2011</text>\n            </g>\n            <g class="tick" transform="translate(691.3122472216207,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2012</text>\n            </g>\n            <g class="tick" transform="translate(746.534762047793,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2013</text>\n            </g>\n            <g class="tick" transform="translate(801.6063956859157,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2014</text>\n            </g>\n            <g class="tick" transform="translate(856.6780293240383,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2015</text>\n            </g>\n            <g class="tick" transform="translate(911.749662962161,160)">\n                <line y1="-142.22222222222223" y2="4"></line>\n                <text y="25">2016</text>\n            </g>\n        </g>\n        <g class="y-grid">\n            <g class="tick" transform="translate(0,17.77777777777777)">\n                <line x2="940"></line>\n                <text y="-5">1.2 percent of national gun sales</text>\n            </g>\n            <g class="tick" transform="translate(0,53.33333333333334)">\n                <line x2="940"></line>\n                <text y="-5">1.0</text>\n            </g>\n            <g class="tick" transform="translate(0,88.88888888888889)">\n                <line x2="940"></line>\n                <text y="-5">0.8</text>\n            </g>\n            <g class="tick" transform="translate(0,124.44444444444446)">\n                <line x2="940"></line>\n                <text y="-5">0.6</text>\n            </g>\n            <g class="tick" transform="translate(0,160)">\n                <line x2="940"></line>\n                <text y="-5">0.4</text>\n            </g>\n        </g>\n        <g class="annotation-bars">\n            <rect width="16.747811873511182" height="142.22222222222223" y="17.77777777777777" transform="translate(762.9493779643614,0)" fill="red" opacity="0.4"></rect>\n        </g>\n        <g class="lines">\n            <path class="line new_jersey" d="M30,148.0888888888889L34.67731682953918,147.02222222222224L39.05287128297907,143.46666666666667L43.73018811251825,139.9111111111111L48.250337037839046,137.24444444444444L52.927653867378226,133.51111111111112L57.45408950886777,131.37777777777777L62.13140633840695,130.66666666666669L66.80872316794614,133.51111111111112L71.33515880943565,134.93333333333334L76.0187623551436,132.97777777777776L80.5451979966331,131.9111111111111L85.2225148261723,133.68888888888887L89.8998316557115,135.2888888888889L94.12450492110172,139.55555555555554L98.8018217506409,140.8L103.3219706759617,143.46666666666667L107.99928750550087,147.02222222222224L112.52572314699042,146.84444444444446L117.2030399765296,146.84444444444446L121.88035680606879,129.42222222222225L126.40679244755832,124.26666666666668L131.0903959932662,108.62222222222223L135.61683163475578,111.82222222222222L140.29414846429495,107.2L144.97146529383414,106.13333333333334L149.19613855922438,107.2L153.87345538876355,108.62222222222223L158.39360431408434,108.26666666666668L163.0709211436235,110.93333333333334L167.59735678511305,114.84444444444443L172.27467361465224,114.48888888888888L176.95199044419144,112L181.47842608568098,111.64444444444443L186.1620296313889,110.57777777777777L190.6884652728784,111.46666666666667L195.3657821024176,106.66666666666669L200.0430989319568,109.86666666666666L204.267772197347,110.75555555555555L208.9450890268862,110.39999999999999L213.465237952207,108.97777777777776L218.14255478174618,108.26666666666668L222.66899042323573,113.42222222222222L227.3463072527749,116.44444444444444L232.0236240823141,117.6888888888889L236.5500597238036,120.35555555555555L241.23366326951154,118.93333333333334L245.76009891100105,121.77777777777777L250.43741574054025,126.75555555555556L255.11473257007944,127.82222222222222L259.4902870235193,128.7111111111111L264.1676038530585,130.13333333333335L268.68775277837926,135.82222222222222L273.3650696079185,139.9111111111111L277.891505249408,138.13333333333333L282.5688220789472,129.95555555555558L287.2461389084864,125.86666666666667L291.7725745499759,128.35555555555555L296.4561780956838,126.4L300.9826137371734,129.77777777777777L305.65993056671255,131.02222222222224L310.33724739625177,134.04444444444445L314.561920661642,136.17777777777778L319.23923749118114,139.73333333333335L323.75938641650197,138.48888888888888L328.43670324604113,139.0222222222222L332.96313888753065,135.46666666666667L337.64045571706987,135.46666666666667L342.31777254660904,139.55555555555554L346.8442081880986,139.73333333333335L351.5278117338065,139.73333333333335L356.05424737529603,136.88888888888889L360.7315642048352,142.4L365.4088810343744,143.2888888888889L369.6335542997646,140.44444444444446L374.3108711293038,139.2L378.8310200546246,136.88888888888889L383.5083368841638,138.66666666666666L388.03477252565335,143.2888888888889L392.7120893551925,145.77777777777777L397.3894061847317,143.82222222222222L401.9158418262212,141.51111111111112L406.59944537192916,141.51111111111112L411.1258810134186,140.44444444444446L415.80319784295784,144.35555555555555L420.480514672497,145.95555555555558L424.7051879378873,149.15555555555557L429.3762180512577,153.6L433.90265369274726,156.0888888888889L438.57997052228643,151.82222222222222L443.10640616377594,150.04444444444445L447.7837229933151,146.48888888888888L452.46103982285433,144.53333333333333L456.98747546434385,144.17777777777778L461.664792293883,143.82222222222222L466.19751465154127,143.64444444444445L470.8748314810805,144.35555555555555L475.55214831061966,145.6L479.9277027640596,147.9111111111111L484.59873287743,147.55555555555557L489.12516851891957,148.9777777777778L493.80248534845873,147.02222222222224L498.32892098994824,146.13333333333333L503.00623781948747,146.66666666666669L507.68355464902663,141.6888888888889L512.2099902905161,138.84444444444443L516.8873071200553,157.33333333333334L521.4200294777136,139.55555555555554L526.0973463072528,137.6L530.774663136792,129.24444444444447L534.9993364021823,127.28888888888889L539.6703665155526,124.80000000000001L544.1968021570422,116.97777777777777L548.8741189865814,109.86666666666666L553.400554628071,107.73333333333335L558.0778714576101,115.02222222222221L562.7551882871493,119.46666666666667L567.2816239286389,118.75555555555556L571.958940758178,123.55555555555556L576.4916631158363,122.84444444444445L581.1689799453754,124.0888888888889L585.8462967749147,131.37777777777777L590.0709700403048,127.64444444444445L594.7420001536752,126.93333333333334L599.2684357951648,128.35555555555555L603.945752624704,130.31111111111113L608.4721882661936,131.02222222222224L613.1495050957327,127.82222222222222L617.8268219252719,124.97777777777779L622.3532575667615,126.04444444444445L627.0305743963006,129.24444444444447L631.5632967539589,132.44444444444443L636.2406135834981,130.84444444444446L640.9179304130373,124.62222222222223L645.1426036784275,125.86666666666667L649.8136337917979,121.60000000000001L654.3400694332875,122.31111111111112L659.0173862628267,126.4L663.5438219043162,124.0888888888889L668.2211387338554,123.91111111111113L672.8984555633946,122.31111111111112L677.424891204884,125.15555555555557L682.1022080344233,127.82222222222222L686.6349303920815,124.44444444444446L691.3122472216207,121.06666666666666L695.9895640511598,117.33333333333334L700.3651185045999,113.95555555555555L705.0361486179703,109.33333333333333L709.5625842594599,108.80000000000001L714.239901088999,110.22222222222221L718.7663367304884,108.97777777777776L723.4436535600278,105.24444444444445L728.1209703895669,101.51111111111112L732.6474060310564,119.82222222222222L737.3247228605956,115.55555555555556L741.8574452182538,131.2L746.534762047793,120.17777777777778L751.2120788773323,110.39999999999999L755.4367521427225,109.5111111111111L760.107782256093,112.35555555555555L764.6342178975825,33.77777777777777L769.3115347271216,30.22222222222223L773.8379703686112,42.48888888888891L778.5152871981503,56.8888888888889L783.1926040276895,70.22222222222223L787.7190396691791,72L792.3963564987182,77.51111111111112L796.9290788563765,88.88888888888889L801.6063956859157,86.93333333333332L806.2837125154549,89.24444444444444L810.5083857808452,89.24444444444444L815.1794158942156,91.02222222222221L819.705851535705,95.46666666666667L824.3831683652443,101.51111111111112L828.9096040067338,98.13333333333333L833.586920836273,99.91111111111111L838.2642376658122,100.97777777777779L842.7906733073017,106.48888888888891L847.4679901368409,108.44444444444446L852.0007124944991,106.66666666666669L856.6780293240383,107.91111111111113L861.3553461535776,107.02222222222224L865.5800194189678,107.2L870.2510495323382,109.68888888888888L874.7774851738277,116.97777777777777L879.4548020033669,113.06666666666666L883.9812376448565,113.24444444444444L888.6585544743956,111.64444444444443L893.3358713039348,115.02222222222221L897.8623069454244,112.17777777777778L902.5396237749635,103.28888888888889L907.0723461326219,118.22222222222223L911.749662962161,112.71111111111111L916.4269797917002,87.82222222222221L920.80253424514,86.22222222222223L925.4735643585104,82.66666666666667L930,71.64444444444443" style="stroke: rgb(236, 102, 38);"></path>\n            <g class="line-dots">\n                <circle r="3" transform="translate(121.88035680606879,129.42222222222225)" style="fill: rgb(236, 102, 38);"></circle>\n                <circle r="3" transform="translate(762.9493779643614,17.77777777777777)" style="fill: red;"></circle>\n                <text x="775" y="15" fill="red">Annotation: Highlighted Data Point</text>\n            </g>\n        </g>\n        <g>\n            <line x1="121.88035680606879" y1="129.42222222222225" x2="762.9493779643614" y2="17.77777777777777" stroke="red" stroke-width="2" marker-end="url(#arrowhead)"/>\n            <text x="450" y="60" fill="red">Trend from 2000 to 2016</text>\n        </g>\n        <defs>\n            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">\n                <polygon points="0 0, 10 3.5, 0 7" fill="red"/>\n            </marker>\n        </defs>\n        <g class="average-line">\n            <line x1="0" y1="60" x2="940" y2="60" stroke="red" stroke-width="1" stroke-dasharray="5,5"/>\n            <text x="10" y="55" fill="red">Average Value Line</text>\n        </g>\n        <rect x="10" y="10" width="920" height="200" fill="none" stroke="red" stroke-width="1"/>\n        <text x="450" y="10" text-anchor="middle" fill="red" font-weight="bold">Understanding Line Charts</text>\n    </g>\n</svg>',
        }

    # 🔹 Print received data from frontend
    print("\n📩 Received data from frontend:")
    print(json.dumps(request.dict(), indent=2))  # Pretty print JSON request data

    try:
        # 🔹 Combine 'name' and 'description' as the topic title
        topic_title = f"{request.topic.name}: {request.topic.description}"

        # 🔹 Use 'explanation' field directly
        explanation = request.topic.explanation

        # 🔹 Generate annotated visualization dynamically
        updated_svg = generate_annotated_visualization(
            request.svgHTML, explanation, topic_title, max_retries=2
        )

        # if not updated_svg:
        #     raise ValueError("Failed to generate annotated visualization.")

        # 🔹 Print updated SVG before sending response
        print("\n✅ Sending updated SVG to frontend:")

        return {"status": True, "updatedSvg": updated_svg}

    except Exception as e:
        print("❌ Error generating annotated visualization:", str(e))
        raise HTTPException(
            status_code=500,
            detail=f"Error generating annotated visualization: {str(e)}",
        )
    



class QuestionRequest(BaseModel):
    question: str
    topic: Topic

@app.post("/api/ask-question")
async def ask_question(request: QuestionRequest):
    try:
        prompt = f"""
        You are a helpful AI tutor explaining a visualization concept to a student.

        Topic: {request.topic.name}
        Description: {request.topic.description}
        Explanation: {request.topic.explanation['content']}

        The student asks: "{request.question}"

        Provide a clear and concise answer that relates to the topic. Give the answer plain text.
        """

        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="gpt-4o-mini"
        )

        reply = chat_completion.choices[0].message.content
        return {"answer": reply}

    except Exception as e:
        return {"error": str(e)}
