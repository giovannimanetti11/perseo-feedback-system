document.addEventListener('DOMContentLoaded', function() {
    var widget = document.getElementById('perseo-feedback-widget');
    var yesButton = document.getElementById('perseo-feedback-yes');
    var noButton = document.getElementById('perseo-feedback-no');
    var closeButton = document.getElementById('perseo-feedback-close');
    var commentBox = document.getElementById('perseo-feedback-comment');
    var submitButton = document.getElementById('perseo-feedback-submit');

    // Check if feedback was already given
    var feedbackGiven = document.cookie.split('; ').find(row => row.startsWith('perseo_feedback_given'));
    if (feedbackGiven) {
        widget.style.display = 'none';
        return;
    }

    // Widget delay of 5s (5000 milliseconds)
    setTimeout(function() {
        widget.classList.add('show');
    }, 5000);

    // Aggiungi l'effetto hover ai pulsanti
    function addHoverEffect(button) {
        button.addEventListener('mouseenter', function() {
            this.style.opacity = '0.8';
        });
        button.addEventListener('mouseleave', function() {
            this.style.opacity = '1';
        });
    }

    addHoverEffect(yesButton);
    addHoverEffect(noButton);

    yesButton.addEventListener('click', function() {
        toggleFeedbackElements('yes');
    });

    noButton.addEventListener('click', function() {
        toggleFeedbackElements('no');
    });

    closeButton.addEventListener('click', function() {
        hideWidget();
    });

    submitButton.addEventListener('click', function() {
        var feedback = widget.dataset.selectedFeedback;
        var comment = commentBox.value;
        sendFeedback(feedback, comment);
    });

    function toggleFeedbackElements(selectedFeedback) {
        var question = document.querySelector('#perseo-feedback-widget span');
        var followupText = perseoSettings.followupText || "Lascia un commento per aiutarci a migliorare.";
        var buttonsContainer = document.querySelector('.buttons-container');
    
        widget.dataset.selectedFeedback = selectedFeedback;
        question.textContent = followupText;
        buttonsContainer.style.display = 'none';
        commentBox.style.display = 'block';
        submitButton.style.display = 'block';

        // Apply custom styles to new elements
        commentBox.style.fontFamily = getComputedStyle(widget).fontFamily;
        commentBox.style.color = '#000';  // Ensure text is visible
        commentBox.style.backgroundColor = '#fff';  // Ensure background is white
        submitButton.style.fontFamily = getComputedStyle(widget).fontFamily;
        submitButton.style.color = getComputedStyle(yesButton).color;
        submitButton.style.backgroundColor = getComputedStyle(yesButton).backgroundColor;

        // Aggiungi l'effetto hover al pulsante di invio
        addHoverEffect(submitButton);

        // Ensure the comment box is editable
        commentBox.removeAttribute('readonly');
        commentBox.removeAttribute('disabled');
    }

    function sendFeedback(feedback, comment) {
        var data = {
            url: window.location.href,
            feedback: feedback,
            comment: comment
        };

        fetch('/wp-json/perseo/v1/feedback', {
            method: 'POST',
            headers: {
                'X-WP-Nonce': perseoSettings.nonce,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }).then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        }).then(data => {
            document.cookie = "perseo_feedback_given=true; max-age=604800; path=/";
            showThankYouMessage();
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    function showThankYouMessage() {
        // Hides textarea and submit button
        commentBox.style.display = 'none';
        submitButton.style.display = 'none';

        // Show thank you message
        var thankYouText = perseoSettings.thankYouText || "Ti ringraziamo per il tuo feedback.";
        var question = document.querySelector('#perseo-feedback-widget span');
        question.textContent = thankYouText;
    }

    function hideWidget() {
        widget.style.display = 'none';
    }
});