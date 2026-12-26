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
stage('Trivy Security Scan') {
    steps {
        sh '''
            failed=0

            for service in auth task notification frontend
            do
                echo "Scanning taskmanager-${service}:ci-${BUILD_NUMBER}"

                if ! trivy image \
                    --image-src docker \
                    --scanners vuln \
                    --severity HIGH,CRITICAL
                    --exit-code 1 \
                    taskmanager-${service}:ci-${BUILD_NUMBER}
                then
                    failed=1
                fi
            done

            exit "$failed"
        '''
    }
}
    }
}
