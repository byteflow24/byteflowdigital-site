from flask import Flask, render_template, request, jsonify
import os

app = Flask(__name__)

app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

def is_ajax():
    return request.headers.get('X-Requested-With') == 'XMLHttpRequest'

@app.route('/')
def home():
    if is_ajax():
        return jsonify({
            'html': render_template('partials/index_content.html'),
            'title': 'Home - ByteFlow Digital',
            'body_class': 'landing'
            }) 
    return render_template('index.html')

@app.route('/about')
def about():
    if is_ajax():
        return jsonify({''
        'html': render_template('partials/about_content.html'),
        'title': 'About - ByteFlow Digital',
        'body_class': ''
        }) 
    return render_template('about_us.html')

@app.route('/services')
def services():
    if is_ajax():
        return jsonify({
            'html': render_template('partials/services_content.html'),
            'title': 'Services - ByteFlow Digital',
            'body_class': ''
            })
    return render_template('services.html')

@app.route('/portfolio')
def portfolio():
    if is_ajax():
        return jsonify({
            'html': render_template('partials/portfolio_content.html'),
            'title': 'Portfolio - ByteFlow Digital',
            'body_class': ''
            })
    return render_template('protfolio.html')

@app.route('/portfolio/<project>')
def portfolio_project(project):
    if is_ajax():
        return jsonify({
            'html': render_template(
                'partials/portfolio_projects_content.html',
                project=project
                ),
            'title': f'Portfolio {project}- ByteFlow Digital',
            'body_class': ''
            })
    return render_template('portfolio_projects.html', project=project)

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    if is_ajax():
        return jsonify({
            'html': render_template('partials/contact_content.html'),
            'title': 'Contact - ByteFlow Digital',
            'body_class': ''
            })
    return render_template('contact_us.html')

# Running app condition
if __name__ == "__main__":
    app.run(debug=True, port=5001)
