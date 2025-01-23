from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import re
from prompt_response import curriculum_generation, explanation_generation, annotation_generation

app = Flask(__name__)
CORS(app)  # Enable CORS

html_code = ""
current_explanation = ""  # Global variable to store the latest explanation
covered_topics = []  # List to store the topics that have been covered
curriculums = {}  # Variable to store the generated curriculums

# Route to receive SVG data
@app.route('/svg', methods=['POST'])
def receive_svg():
    global html_code
    try:
        data = request.get_json()
        html_code = data.get('svg')

        if html_code:
            print(f"Received SVG data: {html_code[:100]}...")
            return jsonify({"message": "SVG received successfully", "svg_length": len(html_code)}), 200
        else:
            return jsonify({"detail": "No SVG data found in the request"}), 400
    except Exception as e:
        return jsonify({"detail": f"Error processing request: {str(e)}"}), 500


# Route to handle topic explanation request
@app.route('/explanation', methods=['POST'])
def get_topic_explanation():
    global html_code  # Access the globally stored SVG
    global covered_topics  # Access the list of covered topics
    global curriculums
    try:
        data = request.get_json()
        selected_topic = data.get('topic')
        covered_topics.append(selected_topic)  # Add the topic to the list of covered topics

        # Replace html_code and curriculums in the explanation prompt
        with open('explanation_generation_prompt.txt', 'r') as file:
            explanation_prompt = file.read()
            explanation_prompt = explanation_prompt.replace("{html_code}", html_code).replace("{curriculum}", str(curriculums)).replace("{selected_topic}", str(selected_topic))
            explanation = explanation_generation(explanation_prompt)

        clean_text = re.sub(r'<.*?>', '', explanation)

        # Replace html_code and curriculums in the explanation prompt
        with open('annotation_generation_prompt.txt', 'r') as file:
            annotation_prompt = file.read()
            annotation_prompt = (annotation_prompt
                        .replace("{html_code}", html_code)
                        .replace("{curriculum}", str(curriculums))
                        .replace("{selected_topic}", str(selected_topic))
                        .replace("{explanation}", clean_text))
            
        annotated_html_code = annotation_generation(annotation_prompt, html_code)

        # Return both the explanation and the SVG to the frontend
        return jsonify({
            "explanation": explanation,
            "svg": annotated_html_code  # Include the annotated SVG data in the response
        }), 200
    
    except Exception as e:
        return jsonify({"detail": f"Error processing the request: {str(e)}"}), 500


# Route to render the index.html template with curriculum and explanation
@app.route('/')
def home():
    global html_code
    global curriculums
    try:
        # Replace html_code in the curriculum prompt
        with open('curriculum_generation_prompt.txt', 'r') as file:
            curriculum_prompt = file.read()
            curriculum_prompt = curriculum_prompt.replace("{html_code}", html_code)
            curriculums = curriculum_generation(curriculum_prompt)

        # Replace html_code and curriculums in the explanation prompt
        with open('summary_generation_prompt.txt', 'r') as file:
            explanation_prompt = file.read()
            explanation_prompt = explanation_prompt.replace("{html_code}", html_code).replace("{curriculum}", str(curriculums))
            explanation = explanation_generation(explanation_prompt)

        # Pass data to the template
        return render_template("index.html", 
                               svg=html_code, 
                               curriculums=curriculums, 
                               explanation=explanation)
    except Exception as e:
        return jsonify({"detail": f"Error rendering the page: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5006, debug=True)
