pipeline {
    agent any

    stages {

        stage('Tests Auth Service') {
            steps {
                dir('services/auth-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Tests Task Service') {
            steps {
                dir('services/task-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Tests Notification Service') {
            steps {
                dir('services/notification-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build -t taskmanager-auth:ci-${BUILD_NUMBER} services/auth-service

                    docker build -t taskmanager-task:ci-${BUILD_NUMBER} services/task-service

                    docker build -t taskmanager-notification:ci-${BUILD_NUMBER} services/notification-service

                    docker build -t taskmanager-frontend:ci-${BUILD_NUMBER} frontend
                '''
            }
        }
    }
}
