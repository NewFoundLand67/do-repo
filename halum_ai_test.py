import ollama
import base64
import os
def encode_image(image_path):
  """Encodes an image file to a base64 string."""
  with open(image_path, "rb") as image_file:
    return base64.b64encode(image_file.read()).decode('utf-8')
    
def analyze_image_with_moondream(image_path, prompt):
  """
  Sends an image and a prompt to the local moondream model via Ollama
  and prints the response.
  """
  if not os.path.exists(image_path):
    print(f"Error: Image file not found at '{image_path}'")
    return

  print(f"Analyzing image: {image_path} with prompt: '{prompt}'")

  try:
    # Encode the image to base64
    base64_image = encode_image(image_path)

    # Send the request to the moondream model
    response = ollama.chat(
      model='moondream',
      messages=[
        {
          'role': 'user',
          'content': prompt,
          'images': [base64_image]
        }
      ]
    )

    # Print the model's response
    print("\n--- Moondream's Response ---")
    print(response['message']['content'])
    print("----------------------------")

  except Exception as e:
    print(f"An error occurred: {e}")
   
if __name__ == "__main__":
          # --- Configuration ---
          # IMPORTANT: Replace with an actual path to a test image on your computer.
          # For example: r"C:\Users\Nicho\Desktop\test_image.jpg"
          # Make sure the image file exists!
          test_image_path = r"C:\Users\Nicho\Desktop\test bmad\temp_images\placeholder_image.jpg"
          test_prompt = "Describe this image in detail."

          # --- Run the analysis ---
          analyze_image_with_moondream(test_image_path, test_prompt)

          # You can try another prompt or image
          # analyze_image_with_moondream(test_image_path, "What is the main subject?")
    