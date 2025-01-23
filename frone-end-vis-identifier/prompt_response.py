import openai
import json
from redlines import Redlines
import urllib.request as urllib2
import requests
from string import Template
import time
import ast
from openai import OpenAI
# import openai
import math
import os



# client = OpenAI(api_key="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")
client = OpenAI(api_key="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")


# def get_completion(prompt, model='gpt-4o-mini-2024-07-18'):
def get_completion(prompt, model='gpt-4o-mini'):
    messages = [{'role': 'user', 'content': prompt}]
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=0, )

    return response.choices[0].message.content


def str2dict(string_data):
    start = []
    stop = []
    for index, char in enumerate(string_data):
        if char == "{":
            start.append(index)
        if char == "}":
            stop.append(index)
    # Character not found
    try:
        a = start[0]
        b = stop[-1]
        dict_str = string_data[a: b + 1]
        dict_str = dict_str.replace("\'", "\"")
        #         print(dict_str)
        nested_dict = json.loads(dict_str)
        print(type(nested_dict))
        return nested_dict
    except:
        return string_data


def curriculum_generation(prompt):
    print("Prompt: ", prompt)
    response = get_completion(prompt)
    response = str2dict(response)
    return response

def explanation_generation(prompt):
    print("Prompt: ", prompt)
    response = get_completion(prompt)
    return response

def annotation_generation(prompt, html_code):
    prompt = prompt + "\n Here is the html code:" + html_code
    print("Prompt: ", prompt)
    response = get_completion(prompt)
    with open("annotation_chart.html", "w") as file:
        # Write the contents of the variable to the file
        file.write(response)
    return response

